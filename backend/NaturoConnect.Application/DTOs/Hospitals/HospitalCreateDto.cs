using System.ComponentModel.DataAnnotations;

namespace NaturoConnect.Application.DTOs.Hospitals;

public class HospitalCreateDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(500)]
    public string Address { get; set; } = string.Empty;

    [Range(1, int.MaxValue)]
    public int CityId { get; set; }
}
