using System.Security.Claims;
using naturoConnect_backend.DTOs.Hospitals;

namespace naturoConnect_backend.Services.Interfaces;

public interface IHospitalService
{
    Task<IReadOnlyList<HospitalListDto>> GetAllAsync(CancellationToken cancellationToken = default);

    Task<HospitalResponseDto> GetByIdAsync(int hospitalId, CancellationToken cancellationToken = default);

    Task<HospitalResponseDto> CreateAsync(
        HospitalCreateDto request,
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default);

    Task<HospitalResponseDto> UpdateAsync(
        int hospitalId,
        HospitalUpdateDto request,
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default);
}
