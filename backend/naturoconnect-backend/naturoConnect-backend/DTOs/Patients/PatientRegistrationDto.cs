using System.ComponentModel.DataAnnotations;
using naturoConnect_backend.DTOs.Authentication;

namespace naturoConnect_backend.DTOs.Patients;

public class PatientRegistrationDto : RegisterDto
{
    [DataType(DataType.Date)]
    public DateTime? DateOfBirth { get; set; }

    [StringLength(30)]
    public string? Gender { get; set; }
}
