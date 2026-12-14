using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using naturoConnect_backend.DTOs.Patients;
using naturoConnect_backend.Services.Interfaces;

namespace naturoConnect_backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PatientsController : ControllerBase
{
    private readonly IPatientService _patientService;

    public PatientsController(IPatientService patientService)
    {
        _patientService = patientService;
    }

    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<IActionResult> Register(
        [FromBody] PatientRegistrationDto request,
        CancellationToken cancellationToken)
    {
        var result = await _patientService.RegisterAsync(request, cancellationToken);
        if (!result.Succeeded)
        {
            return BadRequest(new { errors = result.Errors.Select(error => error.Description) });
        }

        return StatusCode(StatusCodes.Status201Created);
    }

    [Authorize(Roles = "Patient")]
    [HttpGet("me")]
    public async Task<IActionResult> GetMyProfile(CancellationToken cancellationToken)
    {
        var response = await _patientService.GetMyProfileAsync(User, cancellationToken);
        return Ok(response);
    }

    [Authorize(Roles = "Patient")]
    [HttpPut("me")]
    public async Task<IActionResult> UpdateMyProfile(
        [FromBody] PatientUpdateDto request,
        CancellationToken cancellationToken)
    {
        var response = await _patientService.UpdateMyProfileAsync(User, request, cancellationToken);
        return Ok(response);
    }
}
