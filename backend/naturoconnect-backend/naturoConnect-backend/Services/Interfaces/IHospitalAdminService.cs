using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using naturoConnect_backend.DTOs.HospitalAdmins;

namespace naturoConnect_backend.Services.Interfaces;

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
