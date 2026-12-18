using System.Net.Mail;
using System.Text.RegularExpressions;
using GameVault.Auth;
using GameVault.Data;
using GameVault.DTOs;
using GameVault.Models;
using GameVault.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GameVault.Controllers;

[ApiController]
[Route("api/[controller]")]
public partial class AuthController : ControllerBase
{
    private static readonly TimeSpan SessionDuration = TimeSpan.FromDays(30);
    private static readonly HashSet<string> ReservedUsernames = new(StringComparer.OrdinalIgnoreCase)
    {
        "me", "login", "register", "logout", "explore", "settings", "admin", "api", "u", "users", "auth"
    };

    private readonly GameVaultContext _db;

    public AuthController(GameVaultContext db)
    {
        _db = db;
    }

    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register([FromBody] RegisterRequestDto dto)
    {
        string username = dto.Username?.Trim() ?? string.Empty;
        string email = dto.Email?.Trim() ?? string.Empty;
        string password = dto.Password ?? string.Empty;
        string displayName = string.IsNullOrWhiteSpace(dto.DisplayName)
            ? username
            : dto.DisplayName.Trim();

        if (username.Length < 3 || username.Length > 24 || !UsernameRegex().IsMatch(username))
        {
            return BadRequest(new { message = "Username must be 3–24 characters using only letters, numbers, underscores, or hyphens." });
        }

        if (ReservedUsernames.Contains(username))
        {
            return BadRequest(new { message = "That username is reserved. Please choose another." });
        }

        if (!IsValidEmail(email))
        {
            return BadRequest(new { message = "Please enter a valid email address." });
        }

        if (password.Length < 8 || password.Length > 128)
        {
            return BadRequest(new { message = "Password must be between 8 and 128 characters." });
        }

        if (displayName.Length > 40)
        {
            return BadRequest(new { message = "Display name must be 40 characters or fewer." });
        }

        string normalizedUsername = username.ToLowerInvariant();
        string normalizedEmail = email.ToLowerInvariant();

        await using var tx = await _db.Database.BeginTransactionAsync();

        if (await _db.Users.AnyAsync(u => u.NormalizedUsername == normalizedUsername))
        {
            return Conflict(new { message = "That username is already taken." });
        }

        if (await _db.Users.AnyAsync(u => u.NormalizedEmail == normalizedEmail))
        {
            return Conflict(new { message = "An account with that email already exists." });
        }

        DateTime now = DateTime.UtcNow;

        User user = new()
        {
            Id = Guid.NewGuid(),
            Username = username,
            NormalizedUsername = normalizedUsername,
            Email = email,
            NormalizedEmail = normalizedEmail,
            PasswordHash = PasswordHasher.Hash(password),
            DisplayName = displayName,
            IsProfilePublic = true,
            CreatedAt = now
        };

        _db.Users.Add(user);

        string rawToken = PasswordHasher.GenerateSessionToken();
        UserSession session = new()
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TokenHash = PasswordHasher.HashToken(rawToken),
            CreatedAt = now,
            ExpiresAt = now.Add(SessionDuration)
        };
        _db.UserSessions.Add(session);

        await _db.SaveChangesAsync();
        await tx.CommitAsync();

        var stats = await GameQueryHelper.GetUserStatsAsync(_db, user.Id);
        return Ok(new AuthResponseDto(rawToken, MapUserProfile(user, stats)));
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto dto)
    {
        string identifier = dto.Identifier?.Trim().ToLowerInvariant() ?? string.Empty;
        string password = dto.Password ?? string.Empty;

        if (string.IsNullOrEmpty(identifier) || string.IsNullOrEmpty(password))
        {
            return Unauthorized(new { message = "Invalid username/email or password." });
        }

        var user = await _db.Users.FirstOrDefaultAsync(
            u => u.NormalizedUsername == identifier || u.NormalizedEmail == identifier);

        if (user == null || !PasswordHasher.Verify(password, user.PasswordHash))
        {
            return Unauthorized(new { message = "Invalid username/email or password." });
        }

        DateTime now = DateTime.UtcNow;
        var expiredSessions = await _db.UserSessions
            .Where(s => s.UserId == user.Id && s.ExpiresAt <= now)
            .ToListAsync();
        if (expiredSessions.Count > 0)
        {
            _db.UserSessions.RemoveRange(expiredSessions);
        }

        string rawToken = PasswordHasher.GenerateSessionToken();
        UserSession session = new()
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TokenHash = PasswordHasher.HashToken(rawToken),
            CreatedAt = now,
            ExpiresAt = now.Add(SessionDuration)
        };
        _db.UserSessions.Add(session);

        await _db.SaveChangesAsync();

        var stats = await GameQueryHelper.GetUserStatsAsync(_db, user.Id);
        return Ok(new AuthResponseDto(rawToken, MapUserProfile(user, stats)));
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        var sessionId = User.TryGetSessionId();
        if (sessionId.HasValue)
        {
            var session = await _db.UserSessions.FirstOrDefaultAsync(s => s.Id == sessionId.Value);
            if (session != null)
            {
                _db.UserSessions.Remove(session);
                await _db.SaveChangesAsync();
            }
        }

        return Ok();
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me()
    {
        var userId = User.GetUserId();
        var user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
        {
            return Unauthorized();
        }

        var stats = await GameQueryHelper.GetUserStatsAsync(_db, user.Id);
        return Ok(MapUserProfile(user, stats));
    }

    public static UserProfileDto MapUserProfile(User user, CollectionStatsDto stats) => new(
        user.Id,
        user.Username,
        user.Email,
        user.DisplayName,
        user.Bio,
        user.AvatarUrl,
        user.IsProfilePublic,
        user.CreatedAt,
        stats);

    private static bool IsValidEmail(string email)
    {
        if (string.IsNullOrWhiteSpace(email) || email.Length > 254)
        {
            return false;
        }

        try
        {
            var addr = new MailAddress(email);
            return addr.Address == email && email.Contains('.');
        }
        catch
        {
            return false;
        }
    }

    [GeneratedRegex("^[a-zA-Z0-9_-]+$")]
    private static partial Regex UsernameRegex();
}
