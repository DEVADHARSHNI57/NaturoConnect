using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace NaturoConnect.Domain.Entities;

[Index(nameof(Name), nameof(CityId), IsUnique = true)]
public class Hospital
{
    [Key]
    public int HospitalId { get; set; }

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(500)]
    public string Address { get; set; } = string.Empty;

    [StringLength(30)]
    public string? Phone { get; set; }

    [Required]
    [ForeignKey(nameof(City))]
    public int CityId { get; set; }

    [InverseProperty(nameof(City.Hospitals))]
    public City City { get; set; } = null!;

    [InverseProperty(nameof(HospitalAdmin.Hospital))]
    public ICollection<HospitalAdmin> HospitalAdmins { get; set; } = new List<HospitalAdmin>();

    [InverseProperty(nameof(Doctor.Hospital))]
    public ICollection<Doctor> Doctors { get; set; } = new List<Doctor>();
}
