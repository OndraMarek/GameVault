namespace GameVault.DTOs;

public record GameDetailDto(Guid Id, int? IgdbId, string Title, List<string> PlatformNames, string OwnershipType, string CompletionStatus,
    int? Rating, string? Notes, DateTime AddedAt, string? CoverImageUrl,
    string? Description, string? ReleaseDate, List<string> Genres, List<string> Developers);
