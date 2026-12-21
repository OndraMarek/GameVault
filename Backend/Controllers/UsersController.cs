using GameVault.Auth;
using GameVault.Data;
using GameVault.DTOs;
using GameVault.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GameVault.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly GameVaultContext _db;

    public UsersController(GameVaultContext db)
    {
        _db = db;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicUsers([FromQuery] string? search)
    {
        var query = _db.Users
            .AsNoTracking()
            .Where(u => u.IsProfilePublic);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{search.Trim()}%";
            query = query.Where(u =>
                EF.Functions.Like(u.Username, pattern) ||
                EF.Functions.Like(u.DisplayName, pattern));
        }

        var users = await query
            .OrderByDescending(u => u.Games.Count)
            .ThenBy(u => u.Username)
            .Take(30)
            .Select(u => new PublicUserSummaryDto(
                u.Username,
                u.DisplayName,
                u.Bio,
                u.AvatarUrl,
                u.Games.Count,
                u.CreatedAt))
            .ToListAsync();

        return Ok(users);
    }

    [HttpPut("me")]
    [Authorize]
    public async Task<IActionResult> UpdateMe([FromBody] UpdateProfileDto dto)
    {
        var userId = User.GetUserId();
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
        {
            return Unauthorized();
        }

        string displayName = dto.DisplayName?.Trim() ?? string.Empty;
        if (displayName.Length < 1 || displayName.Length > 40)
        {
            return BadRequest(new { message = "Display name must be between 1 and 40 characters." });
        }

        string? bio = string.IsNullOrWhiteSpace(dto.Bio) ? null : dto.Bio.Trim();
        if (bio != null && bio.Length > 280)
        {
            return BadRequest(new { message = "Bio must be 280 characters or fewer." });
        }

        string? avatarUrl = string.IsNullOrWhiteSpace(dto.AvatarUrl) ? null : dto.AvatarUrl.Trim();
        if (avatarUrl != null)
        {
            if (avatarUrl.Length > 500 ||
                !Uri.TryCreate(avatarUrl, UriKind.Absolute, out var uri) ||
                (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
            {
                return BadRequest(new { message = "Avatar URL must be a valid http or https URL (max 500 chars)." });
            }
        }

        user.DisplayName = displayName;
        user.Bio = bio;
        user.AvatarUrl = avatarUrl;
        user.IsProfilePublic = dto.IsProfilePublic;

        await _db.SaveChangesAsync();

        var stats = await GameQueryHelper.GetUserStatsAsync(_db, user.Id);
        return Ok(AuthController.MapUserProfile(user, stats));
    }

    [HttpGet("{username}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicProfile(string username)
    {
        string normalized = username.Trim().ToLowerInvariant();
        var user = await _db.Users.AsNoTracking()
            .FirstOrDefaultAsync(u => u.NormalizedUsername == normalized);

        if (user == null)
        {
            return NotFound(new { message = "User not found." });
        }

        var currentUserId = User.TryGetUserId();
        bool isOwner = currentUserId.HasValue && currentUserId.Value == user.Id;

        if (!user.IsProfilePublic && !isOwner)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = "This collection is private." });
        }

        var stats = await GameQueryHelper.GetUserStatsAsync(_db, user.Id);
        return Ok(new PublicProfileDto(
            user.Username,
            user.DisplayName,
            user.Bio,
            user.AvatarUrl,
            user.IsProfilePublic,
            user.CreatedAt,
            isOwner,
            stats));
    }

    [HttpGet("{username}/games")]
    [AllowAnonymous]
    public async Task<IActionResult> GetUserGames(
        string username,
        [FromQuery] string? search,
        [FromQuery] string? platform,
        [FromQuery] string? status,
        [FromQuery] string? ownership,
        [FromQuery] string? sortBy)
    {
        string normalized = username.Trim().ToLowerInvariant();
        var user = await _db.Users.AsNoTracking()
            .FirstOrDefaultAsync(u => u.NormalizedUsername == normalized);

        if (user == null)
        {
            return NotFound(new { message = "User not found." });
        }

        var currentUserId = User.TryGetUserId();
        bool isOwner = currentUserId.HasValue && currentUserId.Value == user.Id;

        if (!user.IsProfilePublic && !isOwner)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = "This collection is private." });
        }

        var games = await GameQueryHelper.QueryUserGamesAsync(
            _db, user.Id, search, platform, status, ownership, sortBy);

        return Ok(games);
    }
}
