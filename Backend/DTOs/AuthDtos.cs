namespace GameVault.DTOs;

public record RegisterRequestDto(string Username, string Email, string Password, string? DisplayName);

public record LoginRequestDto(string Identifier, string Password);

public record UpdateProfileDto(string DisplayName, string? Bio, string? AvatarUrl, bool IsProfilePublic);

public record CollectionStatsDto(
    int TotalGames,
    int CompletedGames,
    int PlayedGames,
    int BacklogGames,
    double? AverageRating);

public record UserProfileDto(
    Guid Id,
    string Username,
    string Email,
    string DisplayName,
    string? Bio,
    string? AvatarUrl,
    bool IsProfilePublic,
    DateTime CreatedAt,
    CollectionStatsDto Stats);

public record PublicProfileDto(
    string Username,
    string DisplayName,
    string? Bio,
    string? AvatarUrl,
    bool IsProfilePublic,
    DateTime CreatedAt,
    bool IsOwner,
    CollectionStatsDto Stats);

public record PublicUserSummaryDto(
    string Username,
    string DisplayName,
    string? Bio,
    string? AvatarUrl,
    int GameCount,
    DateTime CreatedAt);

public record AuthResponseDto(string Token, UserProfileDto User);
