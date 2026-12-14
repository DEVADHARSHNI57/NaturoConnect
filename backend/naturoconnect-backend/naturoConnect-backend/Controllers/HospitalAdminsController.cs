using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using naturoConnect_backend.DTOs.HospitalAdmins;
using naturoConnect_backend.Services.Interfaces;

namespace naturoConnect_backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HospitalAdminsController : ControllerBase
{
    private readonly IHospitalAdminService _hospitalAdminService;

    public HospitalAdminsController(IHospitalAdminService hospitalAdminService)
    {
        _hospitalAdminService = hospitalAdminService;
    }

    [Authorize(Roles = "SuperAdmin")]
    [HttpPost("hospitals/{hospitalId:int}/admins")]
    public async Task<IActionResult> CreateForHospital(
        int hospitalId,
        [FromBody] HospitalAdminCreateDto request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _hospitalAdminService.CreateForHospitalAsync(
                hospitalId,
                request,
                User,
                cancellationToken);

            if (!result.Succeeded)
            {
                return BadRequest(new { errors = result.Errors.Select(error => error.Description) });
            }

            return StatusCode(StatusCodes.Status201Created);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [Authorize(Roles = "HospitalAdmin")]
    [HttpGet("me")]
    public async Task<IActionResult> GetCurrent(CancellationToken cancellationToken)
    {
        try
        {
            var response = await _hospitalAdminService.GetCurrentAsync(User, cancellationToken);
            return Ok(response);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [Authorize(Roles = "HospitalAdmin")]
    [HttpPut("me")]
    public async Task<IActionResult> UpdateCurrent(
        [FromBody] HospitalAdminUpdateDto request,
        CancellationToken cancellationToken)
    {
        var result = await _hospitalAdminService.UpdateCurrentAsync(User, request, cancellationToken);
        if (!result.Succeeded)
        {
            return BadRequest(new { errors = result.Errors.Select(error => error.Description) });
        }

        return NoContent();
    }
}
