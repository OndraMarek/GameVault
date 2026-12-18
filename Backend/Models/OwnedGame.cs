namespace GameVault.Models;

public enum GamingPlatform
{
    Steam,
    EpicGames,
    PlayStation,
    Xbox,
    GOG,
    Nintendo,
    UbisoftConnect,
    BattleNet,
    Other
}

public enum OwnershipType
{
    Digital,
    Physical,
    Both
}

public enum CompletionStatus
{
    Backlog,
    Played,
    Completed
}

public class OwnedGame
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public User? User { get; set; }
    public int? IgdbId { get; set; }
    public string Title { get; set; } = string.Empty;
    public List<GamingPlatform> Platforms { get; set; } = [];
    public OwnershipType OwnershipType { get; set; } = OwnershipType.Digital;
    public CompletionStatus CompletionStatus { get; set; } = CompletionStatus.Backlog;
    public int? Rating { get; set; }
    public string? Notes { get; set; }
    public DateTime AddedAt { get; set; } = DateTime.UtcNow;
    public string? CoverImageUrl { get; set; }
    public string? Description { get; set; }
    public string? ReleaseDate { get; set; }
    public List<string> Genres { get; set; } = [];
    public List<string> Developers { get; set; } = [];
}