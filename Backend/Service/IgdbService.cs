using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using GameVault.DTOs;

namespace GameVault.Services;

public class IgdbService
{
    private const string TwitchTokenUrl = "https://id.twitch.tv/oauth2/token";
    private const string IgdbGamesUrl = "https://api.igdb.com/v4/games";
    public const int RateLimitDelayMs = 260; // IGDB 4 requests/second limit.

    private static readonly SemaphoreSlim TokenLock = new(1, 1);
    private static string? _cachedToken;
    private static DateTimeOffset _tokenExpiresAt = DateTimeOffset.MinValue;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    private readonly HttpClient _httpClient;
    private readonly ILogger<IgdbService> _logger;
    private readonly string? _clientId;
    private readonly string? _clientSecret;

    public IgdbService(HttpClient httpClient, IConfiguration configuration, ILogger<IgdbService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
        _clientId = configuration["Igdb:ClientId"] ?? configuration["IgdbClientId"];
        _clientSecret = configuration["Igdb:ClientSecret"] ?? configuration["IgdbClientSecret"];
    }

    private const string IgdbGameFields =
        "fields name,summary,first_release_date,cover.image_id,artworks.image_id,genres.name,involved_companies.developer,involved_companies.company.name;";

    private static readonly Regex TrademarkRegex = new(@"[®™©]", RegexOptions.Compiled);
    private static readonly Regex BracketedTextRegex = new(@"\s*[\(\[][^\)\]]*[\)\]]", RegexOptions.Compiled);
    private static readonly Regex MultiSpaceRegex = new(@"\s+", RegexOptions.Compiled);

    public async Task<IgdbGameMetadata?> GetGameBySteamAppIdAsync(int steamAppId)
    {
        var query =
            $"{IgdbGameFields} " +
            $"where external_games.uid = \"{steamAppId}\" & external_games.external_game_source = 1; limit 1;";
        var games = await QueryGamesAsync(query, $"steam:{steamAppId}");
        return games.FirstOrDefault();
    }

    public async Task<IgdbGameMetadata?> SearchBestMatchAsync(string title)
    {
        var cleaned = CleanTitle(title);
        if (string.IsNullOrWhiteSpace(cleaned))
        {
            return null;
        }

        var results = await SearchGamesAsync(cleaned, limit: 5);
        var matchedQuery = cleaned;

        if (results.Count == 0)
        {
            var words = cleaned.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            var minWords = words.Length > 1 ? 1 : words.Length;
            var maxAttempts = 3;

            for (var length = words.Length - 1; length >= minWords && maxAttempts > 0; length--, maxAttempts--)
            {
                var candidate = string.Join(' ', words.Take(length)).TrimEnd(' ', '-', ':', '–', '—');
                if (string.IsNullOrWhiteSpace(candidate))
                {
                    break;
                }

                await Task.Delay(RateLimitDelayMs);
                results = await SearchGamesAsync(candidate, limit: 5);
                if (results.Count > 0)
                {
                    matchedQuery = candidate;
                    break;
                }
            }
        }

        return results.FirstOrDefault(r =>
                   string.Equals(r.Title, matchedQuery, StringComparison.OrdinalIgnoreCase) &&
                   r.CoverImageUrl?.Contains("/t_cover_big_2x/") == true)
               ?? results.FirstOrDefault(r => r.CoverImageUrl?.Contains("/t_cover_big_2x/") == true)
               ?? results.FirstOrDefault();
    }

    public async Task<IgdbGameMetadata?> GetGameByIdAsync(int igdbId)
    {
        var query = $"{IgdbGameFields} where id = {igdbId}; limit 1;";
        var games = await QueryGamesAsync(query, $"id:{igdbId}");
        return games.FirstOrDefault();
    }

    public async Task<List<IgdbGameMetadata>> SearchGamesAsync(string title, int limit = 5)
    {
        var cleaned = CleanTitle(title);
        if (string.IsNullOrWhiteSpace(cleaned))
        {
            return [];
        }

        var escapedTitle = cleaned.Replace("\\", "\\\\").Replace("\"", "\\\"");
        var query = $"search \"{escapedTitle}\"; {IgdbGameFields} limit {limit};";

        return await QueryGamesAsync(query, cleaned);
    }

    private static string CleanTitle(string title)
    {
        if (string.IsNullOrWhiteSpace(title)) return string.Empty;
        var cleaned = TrademarkRegex.Replace(title, string.Empty);
        cleaned = BracketedTextRegex.Replace(cleaned, string.Empty);
        return MultiSpaceRegex.Replace(cleaned, " ").Trim();
    }

    private async Task<List<IgdbGameMetadata>> QueryGamesAsync(string query, string contextLabel)
    {
        if (string.IsNullOrWhiteSpace(_clientId) || string.IsNullOrWhiteSpace(_clientSecret))
        {
            _logger.LogWarning("IGDB credentials (Igdb:ClientId / Igdb:ClientSecret) are not configured. Skipping metadata lookup.");
            return [];
        }

        try
        {
            var token = await GetAccessTokenAsync();
            if (string.IsNullOrWhiteSpace(token))
            {
                return [];
            }

            using var request = new HttpRequestMessage(HttpMethod.Post, IgdbGamesUrl);
            request.Headers.Add("Client-ID", _clientId);
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
            request.Content = new StringContent(query, Encoding.UTF8, "text/plain");

            using var response = await _httpClient.SendAsync(request);
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning("IGDB API returned status {StatusCode} for '{Context}'.", response.StatusCode, contextLabel);
                return [];
            }

            await using var stream = await response.Content.ReadAsStreamAsync();
            var games = await JsonSerializer.DeserializeAsync<List<IgdbGameDto>>(stream, JsonOptions);
            if (games == null)
            {
                return [];
            }

            return games.Select(MapToMetadata).ToList();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to query IGDB API for '{Context}'.", contextLabel);
            return [];
        }
    }

    private async Task<string?> GetAccessTokenAsync()
    {
        if (!string.IsNullOrEmpty(_cachedToken) && DateTimeOffset.UtcNow < _tokenExpiresAt)
        {
            return _cachedToken;
        }

        await TokenLock.WaitAsync();
        try
        {
            if (!string.IsNullOrEmpty(_cachedToken) && DateTimeOffset.UtcNow < _tokenExpiresAt)
            {
                return _cachedToken;
            }

            using var formContent = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["client_id"] = _clientId!,
                ["client_secret"] = _clientSecret!,
                ["grant_type"] = "client_credentials"
            });

            using var response = await _httpClient.PostAsync(TwitchTokenUrl, formContent);
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning("Twitch OAuth token request failed with status {StatusCode}.", response.StatusCode);
                return null;
            }

            var tokenResponse = await response.Content.ReadFromJsonAsync<TwitchTokenResponse>(JsonOptions);
            if (tokenResponse == null || string.IsNullOrWhiteSpace(tokenResponse.AccessToken))
            {
                _logger.LogWarning("Twitch OAuth token response was empty.");
                return null;
            }

            _cachedToken = tokenResponse.AccessToken;
            var lifetimeSeconds = Math.Max(60, tokenResponse.ExpiresIn - 60);
            _tokenExpiresAt = DateTimeOffset.UtcNow.AddSeconds(lifetimeSeconds);

            return _cachedToken;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to obtain Twitch OAuth token for IGDB.");
            return null;
        }
        finally
        {
            TokenLock.Release();
        }
    }

    private static IgdbGameMetadata MapToMetadata(IgdbGameDto game)
    {
        var coverImageId = game.Cover?.ImageId;
        var artworkImageId = game.Artworks?.FirstOrDefault(a => !string.IsNullOrWhiteSpace(a.ImageId))?.ImageId;
        var coverUrl = !string.IsNullOrWhiteSpace(coverImageId)
            ? $"https://images.igdb.com/igdb/image/upload/t_cover_big_2x/{coverImageId}.jpg"
            : !string.IsNullOrWhiteSpace(artworkImageId)
                ? $"https://images.igdb.com/igdb/image/upload/t_1080p/{artworkImageId}.jpg"
                : null;

        string? releaseDate = game.FirstReleaseDate.HasValue
            ? DateTimeOffset.FromUnixTimeSeconds(game.FirstReleaseDate.Value).UtcDateTime.ToString("yyyy-MM-dd")
            : null;

        var genres = game.Genres?
            .Where(g => !string.IsNullOrWhiteSpace(g.Name))
            .Select(g => g.Name)
            .Distinct()
            .ToList() ?? [];

        var developers = game.InvolvedCompanies?
            .Where(ic => ic.Developer && ic.Company != null && !string.IsNullOrWhiteSpace(ic.Company.Name))
            .Select(ic => ic.Company!.Name)
            .Distinct()
            .ToList() ?? [];

        return new IgdbGameMetadata(
            game.Id,
            game.Name,
            coverUrl,
            game.Summary,
            releaseDate,
            genres,
            developers
        );
    }
}
