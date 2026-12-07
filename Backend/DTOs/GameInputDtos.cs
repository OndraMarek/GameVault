using GameVault.Models;

namespace GameVault.DTOs;

public record CreateGameDto(int? IgdbId, string Title, List<GamingPlatform> Platforms, bool HasPlayed, string? CoverImageUrl);

public record UpdateGameDto(int? IgdbId, string Title, List<GamingPlatform> Platforms, bool HasPlayed, string? CoverImageUrl);