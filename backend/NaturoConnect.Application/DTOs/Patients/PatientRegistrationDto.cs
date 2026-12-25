using System.ComponentModel.DataAnnotations;
using NaturoConnect.Application.DTOs.Authentication;

namespace NaturoConnect.Application.DTOs.Patients;

public class PatientRegistrationDto : RegisterDto
{
    [DataType(DataType.Date)]
    public DateTime? DateOfBirth { get; set; }

    [StringLength(30)]
    public string? Gender { get; set; }
}
