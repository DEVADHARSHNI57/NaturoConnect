using System.ComponentModel.DataAnnotations;

namespace naturoConnect_backend.DTOs.Hospitals;

public class HospitalVerificationDto
{
    [Range(1, int.MaxValue)]
    public int HospitalId { get; set; }
}
