using GameVault.Data;
using GameVault.DTOs;
using GameVault.Models;
using Microsoft.EntityFrameworkCore;

namespace GameVault.Services;

public static class GameQueryHelper
{
    public static async Task<List<GameDetailDto>> QueryUserGamesAsync(
        GameVaultContext db,
        Guid userId,
        string? search,
        string? platform,
        string? status,
        string? ownership,
        string? sortBy)
    {
        IQueryable<OwnedGame> query = db.Games.AsNoTracking().Where(g => g.UserId == userId);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{search.Trim()}%";
            query = query.Where(g => EF.Functions.Like(g.Title, pattern));
        }

        var requestedPlatforms = new List<GamingPlatform>();
        if (!string.IsNullOrEmpty(platform) && platform != "All")
        {
            foreach (var part in platform.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            {
                if (!string.Equals(part, "All", StringComparison.OrdinalIgnoreCase) &&
                    Enum.TryParse<GamingPlatform>(part, ignoreCase: true, out var parsedPlatform))
                {
                    requestedPlatforms.Add(parsedPlatform);
                }
            }
        }

        if (!string.IsNullOrEmpty(status) && status != "All")
        {
            if (Enum.TryParse<CompletionStatus>(status, out var requestedStatus))
            {
                query = query.Where(g => g.CompletionStatus == requestedStatus);
            }
        }

        if (!string.IsNullOrEmpty(ownership) && ownership != "All")
        {
            if (Enum.TryParse<OwnershipType>(ownership, out var requestedOwnership))
            {
                query = query.Where(g => g.OwnershipType == requestedOwnership);
            }
        }

        query = sortBy switch
        {
            "TitleDESC" => query.OrderByDescending(g => g.Title),
            "RecentlyAdded" => query.OrderByDescending(g => g.AddedAt),
            "RatingDESC" => query.OrderByDescending(g => g.Rating.HasValue).ThenByDescending(g => g.Rating).ThenBy(g => g.Title),
            "ReleaseDateDESC" => query.OrderByDescending(g => g.ReleaseDate != null && g.ReleaseDate != "").ThenByDescending(g => g.ReleaseDate).ThenBy(g => g.Title),
            _ => query.OrderBy(g => g.Title)
        };

        var gamesInMemory = await query.ToListAsync();

        if (requestedPlatforms.Count > 0)
        {
            gamesInMemory = gamesInMemory
                .Where(g => g.Platforms.Any(p => requestedPlatforms.Contains(p)))
                .ToList();
        }

        return gamesInMemory.Select(MapToDto).ToList();
    }

    public static GameDetailDto MapToDto(OwnedGame game) => new(
        game.Id,
        game.IgdbId,
        game.Title,
        game.Platforms.Select(p => p.ToString()).ToList(),
        game.OwnershipType.ToString(),
        game.CompletionStatus.ToString(),
        game.Rating,
        game.Notes,
        game.AddedAt,
        game.CoverImageUrl,
        game.Description,
        game.ReleaseDate,
        game.Genres,
        game.Developers);

    public static async Task<CollectionStatsDto> GetUserStatsAsync(GameVaultContext db, Guid userId)
    {
        var games = await db.Games
            .AsNoTracking()
            .Where(g => g.UserId == userId)
            .Select(g => new { g.CompletionStatus, g.Rating })
            .ToListAsync();

        int total = games.Count;
        int completed = games.Count(g => g.CompletionStatus == CompletionStatus.Completed);
        int played = games.Count(g => g.CompletionStatus == CompletionStatus.Played);
        int backlog = games.Count(g => g.CompletionStatus == CompletionStatus.Backlog);

        var rated = games.Where(g => g.Rating.HasValue).Select(g => g.Rating!.Value).ToList();
        double? avgRating = rated.Count > 0
            ? Math.Round(rated.Average(), 1)
            : null;

        return new CollectionStatsDto(total, completed, played, backlog, avgRating);
    }
}
