using GameVault.Data;
using GameVault.Models;
using GameVault.Services;
using Microsoft.AspNetCore.Mvc;

namespace GameVault.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SyncController : ControllerBase
    {
        private readonly GameVaultContext _db;
        private readonly SteamService _steamService;
        private readonly IgdbService _igdbService;
        private readonly HttpClient _httpClient;

        public SyncController(
            GameVaultContext db,
            SteamService steamService,
            IgdbService igdbService,
            IHttpClientFactory httpClientFactory)
        {
            _db = db;
            _steamService = steamService;
            _igdbService = igdbService;
            _httpClient = httpClientFactory.CreateClient();
        }

        [HttpPost("steam/{steamId}")]
        public async Task<IActionResult> SyncSteam(string steamId)
        {
            var result = await _steamService.GetOwnedGamesAsync(steamId);

            if (result?.Response?.Games != null)
            {
                foreach (var steamGame in result.Response.Games)
                {
                    var existingGame = _db.Games.FirstOrDefault(
                        g => g.Title == steamGame.Name && g.Platforms.Contains(GamingPlatform.Steam));

                    if (existingGame == null)
                    {
                        var (coverUrl, match) = await ResolveCoverAsync(steamGame.Appid, steamGame.Name);

                        OwnedGame newGame = new()
                        {
                            Id = Guid.NewGuid(),
                            IgdbId = match?.Id,
                            Title = steamGame.Name,
                            Platforms = new List<GamingPlatform> { GamingPlatform.Steam },
                            OwnershipType = OwnershipType.Digital,
                            CompletionStatus = steamGame.Playtime_forever > 0 ? CompletionStatus.Played : CompletionStatus.Backlog,
                            AddedAt = DateTime.UtcNow,
                            CoverImageUrl = coverUrl,
                            Description = match?.Description,
                            ReleaseDate = match?.ReleaseDate,
                            Genres = match?.Genres ?? [],
                            Developers = match?.Developers ?? []
                        };
                        _db.Games.Add(newGame);
                    }
                    else
                    {
                        bool isPlayedOnSteam = steamGame.Playtime_forever > 0;

                        if (isPlayedOnSteam && existingGame.CompletionStatus == CompletionStatus.Backlog)
                        {
                            existingGame.CompletionStatus = CompletionStatus.Played;
                        }

                        if (string.IsNullOrEmpty(existingGame.CoverImageUrl))
                        {
                            var (coverUrl, match) = await ResolveCoverAsync(steamGame.Appid, steamGame.Name);
                            existingGame.CoverImageUrl = coverUrl;
                            if (match != null)
                            {
                                existingGame.IgdbId ??= match.Id;
                            }
                        }
                    }
                }
                await _db.SaveChangesAsync();
            }

            return Ok("Synchronization was successful!");
        }

        private async Task<(string? CoverUrl, DTOs.IgdbGameMetadata? Match)> ResolveCoverAsync(int appId, string title)
        {
            string steamCoverUrl = $"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{appId}/library_600x900_2x.jpg";

            try
            {
                using var request = new HttpRequestMessage(HttpMethod.Head, steamCoverUrl);
                using var response = await _httpClient.SendAsync(request);
                if (response.IsSuccessStatusCode)
                {
                    return (steamCoverUrl, null);
                }
            }
            catch
            {
                // Fall back to IGDB if the Steam CDN check fails.
            }

            var match = await _igdbService.SearchBestMatchAsync(title);
            return (match?.CoverImageUrl, match);
        }
    }
}