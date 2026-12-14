using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using naturoConnect_backend.Data;
using naturoConnect_backend.DTOs.HospitalAdmins;
using naturoConnect_backend.Models;
using naturoConnect_backend.Repositories.Interfaces;
using naturoConnect_backend.Services.Interfaces;

namespace naturoConnect_backend.Services.Implementations;

public class HospitalAdminService : IHospitalAdminService
{
    private readonly ApplicationDbContext _context;
    private readonly IAuthService _authService;
    private readonly IHospitalAdminRepository _hospitalAdminRepository;
    private readonly UserManager<User> _userManager;

    public HospitalAdminService(
        ApplicationDbContext context,
        IAuthService authService,
        IHospitalAdminRepository hospitalAdminRepository,
        UserManager<User> userManager)
    {
        _context = context;
        _authService = authService;
        _hospitalAdminRepository = hospitalAdminRepository;
        _userManager = userManager;
    }

    public async Task<IdentityResult> CreateForHospitalAsync(
        int hospitalId,
        HospitalAdminCreateDto request,
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(principal);
        cancellationToken.ThrowIfCancellationRequested();
        Validate(request);
        await EnsureSuperAdminAsync(principal);

        if (!await _context.Hospitals.AnyAsync(hospital => hospital.HospitalId == hospitalId, cancellationToken))
        {
            throw new KeyNotFoundException("Hospital was not found.");
        }

        await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
        var registrationResult = await _authService.RegisterAsync(request, cancellationToken);
        if (!registrationResult.Succeeded)
        {
            return registrationResult;
        }

        var user = await _userManager.FindByEmailAsync(request.Email.Trim())
            ?? throw new InvalidOperationException("The registered user could not be retrieved.");

        var patientRoleRemoval = await _userManager.RemoveFromRoleAsync(user, "Patient");
        if (!patientRoleRemoval.Succeeded)
        {
            return patientRoleRemoval;
        }

        var adminRoleResult = await _userManager.AddToRoleAsync(user, "HospitalAdmin");
        if (!adminRoleResult.Succeeded)
        {
            return adminRoleResult;
        }

        await _hospitalAdminRepository.AddAsync(new HospitalAdmin
        {
            UserId = user.Id,
            HospitalId = hospitalId
        }, cancellationToken);

        await transaction.CommitAsync(cancellationToken);
        return IdentityResult.Success;
    }

    public async Task<HospitalAdminResponseDto> GetCurrentAsync(
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(principal);
        cancellationToken.ThrowIfCancellationRequested();

        var user = await GetCurrentAdminUserAsync(principal);
        var hospitalAdmin = await _context.HospitalAdmins
            .AsNoTracking()
            .SingleOrDefaultAsync(admin => admin.UserId == user.Id, cancellationToken)
            ?? throw new KeyNotFoundException("Hospital administrator profile was not found.");

        return ToResponse(hospitalAdmin);
    }

    public async Task<IdentityResult> UpdateCurrentAsync(
        ClaimsPrincipal principal,
        HospitalAdminUpdateDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(principal);
        ArgumentNullException.ThrowIfNull(request);
        cancellationToken.ThrowIfCancellationRequested();
        Validate(request);

        var user = await GetCurrentAdminUserAsync(principal);
        if (request.UserName is not null)
        {
            user.UserName = request.UserName.Trim();
        }

        if (request.Email is not null)
        {
            user.Email = request.Email.Trim();
        }

        if (request.PhoneNumber is not null)
        {
            user.PhoneNumber = request.PhoneNumber.Trim();
        }

        return await _userManager.UpdateAsync(user);
    }

    private async Task<User> GetCurrentAdminUserAsync(ClaimsPrincipal principal)
    {
        var user = await _userManager.GetUserAsync(principal)
            ?? throw new UnauthorizedAccessException("The authenticated user could not be found.");

        if (!await _userManager.IsInRoleAsync(user, "HospitalAdmin"))
        {
            throw new UnauthorizedAccessException("The authenticated user is not a hospital administrator.");
        }

        return user;
    }

    private async Task EnsureSuperAdminAsync(ClaimsPrincipal principal)
    {
        var user = await _userManager.GetUserAsync(principal)
            ?? throw new UnauthorizedAccessException("The authenticated user could not be found.");

        if (!await _userManager.IsInRoleAsync(user, "SuperAdmin"))
        {
            throw new UnauthorizedAccessException("Only a Super Admin can create a hospital administrator.");
        }
    }

    private static HospitalAdminResponseDto ToResponse(HospitalAdmin hospitalAdmin)
    {
        return new HospitalAdminResponseDto
        {
            HospitalAdminId = hospitalAdmin.HospitalAdminId,
            HospitalId = hospitalAdmin.HospitalId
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
