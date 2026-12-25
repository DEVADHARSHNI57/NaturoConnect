using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using NaturoConnect.Application.DTOs.Authentication;

namespace NaturoConnect.Application.Services;

public interface IAuthService
{
    Task<IdentityResult> RegisterAsync(RegisterDto request, CancellationToken cancellationToken = default);

    Task<LoginResponseDto?> LoginAsync(LoginDto request, CancellationToken cancellationToken = default);

    Task<UserResponseDto> GetAuthenticatedUserAsync(
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default);

    Task<IdentityResult> ChangePasswordAsync(
        ClaimsPrincipal principal,
        ChangePasswordDto request,
        CancellationToken cancellationToken = default);
}
