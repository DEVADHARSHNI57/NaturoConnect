using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using naturoConnect_backend.Data;
using naturoConnect_backend.DTOs.Hospitals;
using naturoConnect_backend.Models;
using naturoConnect_backend.Repositories.Interfaces;
using naturoConnect_backend.Services.Interfaces;

namespace naturoConnect_backend.Services.Implementations;

public class HospitalService : IHospitalService
{
    private readonly ApplicationDbContext _context;
    private readonly IHospitalRepository _hospitalRepository;
    private readonly UserManager<User> _userManager;

    public HospitalService(
        ApplicationDbContext context,
        IHospitalRepository hospitalRepository,
        UserManager<User> userManager)
    {
        _context = context;
        _hospitalRepository = hospitalRepository;
        _userManager = userManager;
    }

    public async Task<IReadOnlyList<HospitalListDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Hospitals
            .AsNoTracking()
            .OrderBy(hospital => hospital.Name)
            .Select(hospital => new HospitalListDto
            {
                HospitalId = hospital.HospitalId,
                Name = hospital.Name,
                CityId = hospital.CityId
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<HospitalResponseDto> GetByIdAsync(
        int hospitalId,
        CancellationToken cancellationToken = default)
    {
        var hospital = await _hospitalRepository.GetByIdAsync(hospitalId, cancellationToken)
            ?? throw new KeyNotFoundException("Hospital was not found.");

        return ToResponse(hospital);
    }

    public async Task<HospitalResponseDto> CreateAsync(
        HospitalCreateDto request,
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(principal);
        cancellationToken.ThrowIfCancellationRequested();
        Validate(request);
        await EnsureSuperAdminAsync(principal);
        await EnsureCityExistsAsync(request.CityId, cancellationToken);

        var hospital = new Hospital
        {
            Name = request.Name.Trim(),
            Address = request.Address.Trim(),
            CityId = request.CityId
        };

        await _hospitalRepository.AddAsync(hospital, cancellationToken);
        return ToResponse(hospital);
    }

    public async Task<HospitalResponseDto> UpdateAsync(
        int hospitalId,
        HospitalUpdateDto request,
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(principal);
        cancellationToken.ThrowIfCancellationRequested();
        Validate(request);
        if (request.Name is not null && string.IsNullOrWhiteSpace(request.Name))
        {
            throw new ValidationException("Hospital name cannot be empty.");
        }

        if (request.Address is not null && string.IsNullOrWhiteSpace(request.Address))
        {
            throw new ValidationException("Hospital address cannot be empty.");
        }

        await EnsureCanManageHospitalAsync(principal, hospitalId, cancellationToken);

        var hospital = await _hospitalRepository.GetByIdAsync(hospitalId, cancellationToken)
            ?? throw new KeyNotFoundException("Hospital was not found.");

        if (request.Name is not null)
        {
            hospital.Name = request.Name.Trim();
        }

        if (request.Address is not null)
        {
            hospital.Address = request.Address.Trim();
        }

        if (request.CityId.HasValue)
        {
            await EnsureCityExistsAsync(request.CityId.Value, cancellationToken);
            hospital.CityId = request.CityId.Value;
        }

        await _hospitalRepository.UpdateAsync(hospital, cancellationToken);
        return ToResponse(hospital);
    }

    private async Task EnsureCanManageHospitalAsync(
        ClaimsPrincipal principal,
        int hospitalId,
        CancellationToken cancellationToken)
    {
        var user = await _userManager.GetUserAsync(principal)
            ?? throw new UnauthorizedAccessException("The authenticated user could not be found.");

        if (await _userManager.IsInRoleAsync(user, "SuperAdmin"))
        {
            return;
        }

        if (!await _context.HospitalAdmins.AnyAsync(
                admin => admin.UserId == user.Id && admin.HospitalId == hospitalId,
                cancellationToken))
        {
            throw new UnauthorizedAccessException("You are not authorized to manage this hospital.");
        }
    }

    private async Task EnsureSuperAdminAsync(ClaimsPrincipal principal)
    {
        var user = await _userManager.GetUserAsync(principal)
            ?? throw new UnauthorizedAccessException("The authenticated user could not be found.");

        if (!await _userManager.IsInRoleAsync(user, "SuperAdmin"))
        {
            throw new UnauthorizedAccessException("Only a Super Admin can create a hospital.");
        }
    }

    private async Task EnsureCityExistsAsync(int cityId, CancellationToken cancellationToken)
    {
        if (!await _context.Cities.AnyAsync(city => city.CityId == cityId, cancellationToken))
        {
            throw new ValidationException("The specified city does not exist.");
        }
    }

    private static HospitalResponseDto ToResponse(Hospital hospital)
    {
        return new HospitalResponseDto
        {
            HospitalId = hospital.HospitalId,
            Name = hospital.Name,
            Address = hospital.Address,
            CityId = hospital.CityId
        };
    }

    private static void Validate(object request)
    {
        var results = new List<ValidationResult>();
        if (!Validator.TryValidateObject(request, new ValidationContext(request), results, validateAllProperties: true))
        {
            throw new ValidationException(string.Join(" ", results.Select(result => result.ErrorMessage)));
        }
    }
}
