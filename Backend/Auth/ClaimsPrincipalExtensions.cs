using System.Security.Claims;

namespace GameVault.Auth;

public static class ClaimsPrincipalExtensions
{
    public static Guid? TryGetUserId(this ClaimsPrincipal principal)
    {
        string? raw = principal.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(raw, out var id) ? id : null;
    }

    public static Guid GetUserId(this ClaimsPrincipal principal)
    {
        return TryGetUserId(principal)
            ?? throw new UnauthorizedAccessException("User ID claim is missing.");
    }

    public static Guid? TryGetSessionId(this ClaimsPrincipal principal)
    {
        string? raw = principal.FindFirstValue(SessionAuthenticationHandler.SessionIdClaimType);
        return Guid.TryParse(raw, out var id) ? id : null;
    }
}
