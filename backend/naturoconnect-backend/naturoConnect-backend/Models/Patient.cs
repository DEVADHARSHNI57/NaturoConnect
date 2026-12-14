using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace naturoConnect_backend.Models;

[Index(nameof(UserId), IsUnique = true)]
public class Patient
{
    [Key]
    public int PatientId { get; set; }

    [Required]
    [ForeignKey(nameof(User))]
    public int UserId { get; set; }

    [InverseProperty(nameof(Models.User.Patient))]
    public User User { get; set; } = null!;

    [DataType(DataType.Date)]
    public DateTime? DateOfBirth { get; set; }

    [StringLength(30)]
    public string? Gender { get; set; }
}
