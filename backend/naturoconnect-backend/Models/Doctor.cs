using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace naturoConnect_backend.Models;

public class Doctor
{
    [Key]
    public int DoctorId { get; set; }

    [Required]
    [StringLength(100)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string LastName { get; set; } = string.Empty;

    [Required]
    [StringLength(150)]
    public string Specialization { get; set; } = string.Empty;

    [StringLength(200)]
    public string? Qualification { get; set; }

    [Range(0, 100)]
    public int YearsOfExperience { get; set; }

    [Required]
    [ForeignKey(nameof(Hospital))]
    public int HospitalId { get; set; }

    [InverseProperty(nameof(Models.Hospital.Doctors))]
    public Hospital Hospital { get; set; } = null!;
}
