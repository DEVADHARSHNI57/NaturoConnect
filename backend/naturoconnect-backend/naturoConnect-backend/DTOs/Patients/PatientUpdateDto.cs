using System.ComponentModel.DataAnnotations;

namespace naturoConnect_backend.DTOs.Patients;

public class PatientUpdateDto
{
    [DataType(DataType.Date)]
    public DateTime? DateOfBirth { get; set; }

    [StringLength(30)]
    public string? Gender { get; set; }
}
