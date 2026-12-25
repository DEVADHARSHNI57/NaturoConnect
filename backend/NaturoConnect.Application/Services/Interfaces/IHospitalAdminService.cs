using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using NaturoConnect.Application.DTOs.HospitalAdmins;

namespace NaturoConnect.Application.Services;

public interface IHospitalAdminService
{
    Task<IdentityResult> CreateForHospitalAsync(
        int hospitalId,
        HospitalAdminCreateDto request,
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default);

    Task<HospitalAdminResponseDto> GetCurrentAsync(
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default);

    Task<IdentityResult> UpdateCurrentAsync(
        ClaimsPrincipal principal,
        HospitalAdminUpdateDto request,
        CancellationToken cancellationToken = default);
}
