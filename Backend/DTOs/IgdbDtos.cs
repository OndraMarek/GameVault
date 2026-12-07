using System.Text.Json.Serialization;

namespace GameVault.DTOs;

public class TwitchTokenResponse
{
    [JsonPropertyName("access_token")]
    public string AccessToken { get; set; } = string.Empty;

    [JsonPropertyName("expires_in")]
    public int ExpiresIn { get; set; }

    [JsonPropertyName("token_type")]
    public string TokenType { get; set; } = string.Empty;
}

public class IgdbGameDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Summary { get; set; }

    [JsonPropertyName("first_release_date")]
    public long? FirstReleaseDate { get; set; }

    public IgdbImageDto? Cover { get; set; }
    public List<IgdbImageDto>? Artworks { get; set; }
    public List<IgdbNamedItemDto>? Genres { get; set; }

    [JsonPropertyName("involved_companies")]
    public List<IgdbInvolvedCompanyDto>? InvolvedCompanies { get; set; }
}

public class IgdbImageDto
{
    [JsonPropertyName("image_id")]
    public string? ImageId { get; set; }
}

public class IgdbNamedItemDto
{
    public string Name { get; set; } = string.Empty;
}

public class IgdbInvolvedCompanyDto
{
    public bool Developer { get; set; }
    public IgdbNamedItemDto? Company { get; set; }
}

public record IgdbGameMetadata(
    int Id,
    string Title,
    string? CoverImageUrl,
    string? Description,
    string? ReleaseDate,
    List<string> Genres,
    List<string> Developers
);
