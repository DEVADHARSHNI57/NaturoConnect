using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace NaturoConnect.Domain.Entities;

[Index(nameof(UserId), IsUnique = true)]
public class HospitalAdmin
{
    [Key]
    public int HospitalAdminId { get; set; }

    [Required]
    [ForeignKey(nameof(User))]
    public int UserId { get; set; }

    [InverseProperty(nameof(User.HospitalAdmin))]
    public User User { get; set; } = null!;

    [Required]
    [ForeignKey(nameof(Hospital))]
    public int HospitalId { get; set; }

    [InverseProperty(nameof(Hospital.HospitalAdmins))]
    public Hospital Hospital { get; set; } = null!;
}
