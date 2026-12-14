using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using naturoConnect_backend.DTOs.Hospitals;
using naturoConnect_backend.Services.Interfaces;

namespace naturoConnect_backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HospitalsController : ControllerBase
{
    private readonly IHospitalService _hospitalService;

    public HospitalsController(IHospitalService hospitalService)
    {
        _hospitalService = hospitalService;
    }

    [AllowAnonymous]
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var hospitals = await _hospitalService.GetAllAsync(cancellationToken);
        return Ok(hospitals);
    }

    [AllowAnonymous]
    [HttpGet("{hospitalId:int}")]
    public async Task<IActionResult> GetById(int hospitalId, CancellationToken cancellationToken)
    {
        try
        {
            var hospital = await _hospitalService.GetByIdAsync(hospitalId, cancellationToken);
            return Ok(hospital);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [Authorize(Roles = "SuperAdmin")]
    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] HospitalCreateDto request,
        CancellationToken cancellationToken)
    {
        try
        {
            var hospital = await _hospitalService.CreateAsync(request, User, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { hospitalId = hospital.HospitalId }, hospital);
        }
        catch (System.ComponentModel.DataAnnotations.ValidationException exception)
        {
            return BadRequest(new { error = exception.Message });
        }
    }

    [Authorize]
    [HttpPut("{hospitalId:int}")]
    public async Task<IActionResult> Update(
        int hospitalId,
        [FromBody] HospitalUpdateDto request,
        CancellationToken cancellationToken)
    {
        try
        {
            var hospital = await _hospitalService.UpdateAsync(hospitalId, request, User, cancellationToken);
            return Ok(hospital);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (System.ComponentModel.DataAnnotations.ValidationException exception)
        {
            return BadRequest(new { error = exception.Message });
        }
    }
}
