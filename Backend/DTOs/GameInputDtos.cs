using GameVault.Models;

namespace GameVault.DTOs;

public record CreateGameDto(int? IgdbId, string Title, List<GamingPlatform> Platforms, OwnershipType OwnershipType,
    CompletionStatus CompletionStatus, int? Rating, string? Notes, string? CoverImageUrl);

public record UpdateGameDto(int? IgdbId, string Title, List<GamingPlatform> Platforms, OwnershipType OwnershipType,
    CompletionStatus CompletionStatus, int? Rating, string? Notes, string? CoverImageUrl);