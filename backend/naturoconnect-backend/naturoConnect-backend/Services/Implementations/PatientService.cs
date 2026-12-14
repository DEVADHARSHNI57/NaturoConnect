using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using naturoConnect_backend.Data;
using naturoConnect_backend.DTOs.Patients;
using naturoConnect_backend.Models;
using naturoConnect_backend.Repositories.Interfaces;
using naturoConnect_backend.Services.Interfaces;

namespace naturoConnect_backend.Services.Implementations;

public class PatientService : IPatientService
{
    private readonly ApplicationDbContext _context;
    private readonly IAuthService _authService;
    private readonly IPatientRepository _patientRepository;
    private readonly UserManager<User> _userManager;

    public PatientService(
        ApplicationDbContext context,
        IAuthService authService,
        IPatientRepository patientRepository,
        UserManager<User> userManager)
    {
        _context = context;
        _authService = authService;
        _patientRepository = patientRepository;
        _userManager = userManager;
    }

    public async Task<IdentityResult> RegisterAsync(
        PatientRegistrationDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        cancellationToken.ThrowIfCancellationRequested();
        Validate(request);

        await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
        var registrationResult = await _authService.RegisterAsync(request, cancellationToken);
        if (!registrationResult.Succeeded)
        {
            return registrationResult;
        }

        var user = await _userManager.FindByEmailAsync(request.Email.Trim())
            ?? throw new InvalidOperationException("The registered user could not be retrieved.");

        var patient = new Patient
        {
            UserId = user.Id,
            DateOfBirth = request.DateOfBirth,
            Gender = NormalizeOptional(request.Gender)
        };

        await _patientRepository.AddAsync(patient, cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return IdentityResult.Success;
    }

    public async Task<PatientResponseDto> GetMyProfileAsync(
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(principal);
        cancellationToken.ThrowIfCancellationRequested();

        var patient = await GetCurrentPatientAsync(principal, cancellationToken);
        return ToResponse(patient);
    }

    public async Task<PatientResponseDto> UpdateMyProfileAsync(
        ClaimsPrincipal principal,
        PatientUpdateDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(principal);
        ArgumentNullException.ThrowIfNull(request);
        cancellationToken.ThrowIfCancellationRequested();
        Validate(request);

        var patient = await GetCurrentPatientAsync(principal, cancellationToken);
        patient.DateOfBirth = request.DateOfBirth;
        patient.Gender = NormalizeOptional(request.Gender);

        await _patientRepository.UpdateAsync(patient, cancellationToken);
        return ToResponse(patient);
    }

    private async Task<Patient> GetCurrentPatientAsync(
        ClaimsPrincipal principal,
        CancellationToken cancellationToken)
    {
        var user = await _userManager.GetUserAsync(principal)
            ?? throw new UnauthorizedAccessException("The authenticated user could not be found.");

        if (!await _userManager.IsInRoleAsync(user, "Patient"))
        {
            throw new UnauthorizedAccessException("The authenticated user is not a patient.");
        }

        return await _context.Patients
            .SingleOrDefaultAsync(patient => patient.UserId == user.Id, cancellationToken)
            ?? throw new KeyNotFoundException("Patient profile was not found.");
    }

    private static PatientResponseDto ToResponse(Patient patient)
    {
        return new PatientResponseDto
        {
            PatientId = patient.PatientId,
            DateOfBirth = patient.DateOfBirth,
            Gender = patient.Gender
        };
    }

    private static string? NormalizeOptional(string? value)
    {
        return string.IsNullOrWhiteSpace(value) ? null : value.Trim();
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
