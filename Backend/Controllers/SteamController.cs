using GameVault.Auth;
using GameVault.Data;
using GameVault.Models;
using GameVault.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GameVault.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class SteamController : ControllerBase
    {
        private readonly GameVaultContext _db;
        private readonly SteamService _steamService;
        private readonly IgdbService _igdbService;
        private readonly HttpClient _httpClient;
        private readonly ILogger<SteamController> _logger;

        public SteamController(
            GameVaultContext db,
            SteamService steamService,
            IgdbService igdbService,
            IHttpClientFactory httpClientFactory,
            ILogger<SteamController> logger)
        {
            _db = db;
            _steamService = steamService;
            _igdbService = igdbService;
            _httpClient = httpClientFactory.CreateClient();
            _logger = logger;
        }

        [HttpPost("sync/{steamId}")]
        public async Task<IActionResult> SyncSteam(string steamId)
        {
            var userId = User.GetUserId();
            var result = await _steamService.GetOwnedGamesAsync(steamId);

            if (result?.Response?.Games != null)
            {
                var userGames = await _db.Games
                    .Where(g => g.UserId == userId)
                    .ToListAsync();

                foreach (var steamGame in result.Response.Games)
                {
                    var existingGame = userGames.FirstOrDefault(
                        g => g.Title == steamGame.Name && g.Platforms.Contains(GamingPlatform.Steam));

                    if (existingGame == null)
                    {
                        var steamCoverUrl = await GetValidSteamCoverUrlAsync(steamGame.Appid);
                        var match = await FindIgdbMatchForSteamGameAsync(steamGame.Appid, steamGame.Name);

                        OwnedGame newGame = new()
                        {
                            Id = Guid.NewGuid(),
                            UserId = userId,
                            IgdbId = match?.Id,
                            Title = steamGame.Name,
                            Platforms = new List<GamingPlatform> { GamingPlatform.Steam },
                            OwnershipType = OwnershipType.Digital,
                            CompletionStatus = steamGame.Playtime_forever > 0 ? CompletionStatus.Played : CompletionStatus.Backlog,
                            AddedAt = DateTime.UtcNow,
                            CoverImageUrl = steamCoverUrl ?? match?.CoverImageUrl,
                            Description = match?.Description,
                            ReleaseDate = match?.ReleaseDate,
                            Genres = match?.Genres ?? [],
                            Developers = match?.Developers ?? []
                        };
                        _db.Games.Add(newGame);
                        userGames.Add(newGame);
                    }
                    else
                    {
                        bool isPlayedOnSteam = steamGame.Playtime_forever > 0;

                        if (isPlayedOnSteam && existingGame.CompletionStatus == CompletionStatus.Backlog)
                        {
                            existingGame.CompletionStatus = CompletionStatus.Played;
                        }

                        bool needsCover = string.IsNullOrEmpty(existingGame.CoverImageUrl);
                        bool needsMetadata = string.IsNullOrEmpty(existingGame.ReleaseDate) && string.IsNullOrEmpty(existingGame.Description);

                        if (needsCover || needsMetadata)
                        {
                            var steamCoverUrl = needsCover ? await GetValidSteamCoverUrlAsync(steamGame.Appid) : null;
                            var match = await FindIgdbMatchForSteamGameAsync(steamGame.Appid, steamGame.Name);

                            if (needsCover)
                            {
                                existingGame.CoverImageUrl = steamCoverUrl ?? match?.CoverImageUrl;
                            }

                            if (match != null)
                            {
                                existingGame.IgdbId ??= match.Id;
                                if (string.IsNullOrEmpty(existingGame.Description)) existingGame.Description = match.Description;
                                if (string.IsNullOrEmpty(existingGame.ReleaseDate)) existingGame.ReleaseDate = match.ReleaseDate;
                                if (existingGame.Genres.Count == 0) existingGame.Genres = match.Genres;
                                if (existingGame.Developers.Count == 0) existingGame.Developers = match.Developers;
                            }
                        }
                    }
                }
                await _db.SaveChangesAsync();
            }

            return Ok("Synchronization was successful!");
        }

        private async Task<string?> GetValidSteamCoverUrlAsync(int appId)
        {
            string steamCoverUrl = $"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{appId}/library_600x900_2x.jpg";

            try
            {
                using var request = new HttpRequestMessage(HttpMethod.Head, steamCoverUrl);
                using var response = await _httpClient.SendAsync(request);
                if (response.IsSuccessStatusCode)
                {
                    return steamCoverUrl;
                }
            }
            catch (HttpRequestException ex)
            {
                _logger.LogWarning(ex, "Could not check the Steam cover for app {AppId}", appId);
            }

            return null;
        }

        private async Task<DTOs.IgdbGameMetadata?> FindIgdbMatchForSteamGameAsync(int appId, string title)
        {
            var match = await _igdbService.GetGameBySteamAppIdAsync(appId);
            await Task.Delay(IgdbService.RateLimitDelayMs);

            if (match != null)
            {
                return match;
            }

            match = await _igdbService.SearchBestMatchAsync(title);
            await Task.Delay(IgdbService.RateLimitDelayMs);
            return match;
        }
    }
}
