namespace NaturoConnect.Application.DTOs.Patients;

public class PatientResponseDto
{
    public int PatientId { get; set; }

    public DateTime? DateOfBirth { get; set; }

    public string? Gender { get; set; }
}
