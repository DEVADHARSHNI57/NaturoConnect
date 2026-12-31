using System.ComponentModel.DataAnnotations;

namespace NaturoConnect.Application.DTOs.Hospitals;

public class HospitalUpdateDto
{
    [StringLength(200)]
    public string? Name { get; set; }

    [StringLength(500)]
    public string? Address { get; set; }

    [StringLength(30)]
    public string? Phone { get; set; }

    [Range(1, int.MaxValue)]
    public int? CityId { get; set; }
}
