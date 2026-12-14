using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using naturoConnect_backend.DTOs.Patients;

namespace naturoConnect_backend.Services.Interfaces;

public interface IPatientService
{
    Task<IdentityResult> RegisterAsync(
        PatientRegistrationDto request,
        CancellationToken cancellationToken = default);

    Task<PatientResponseDto> GetMyProfileAsync(
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default);

    Task<PatientResponseDto> UpdateMyProfileAsync(
        ClaimsPrincipal principal,
        PatientUpdateDto request,
        CancellationToken cancellationToken = default);
}
