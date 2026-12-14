using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace naturoConnect_backend.Models;

[Index(nameof(StateId), nameof(Name), IsUnique = true)]
public class City
{
    [Key]
    public int CityId { get; set; }

    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [ForeignKey(nameof(State))]
    public int StateId { get; set; }

    [InverseProperty(nameof(Models.State.Cities))]
    public State State { get; set; } = null!;

    [InverseProperty(nameof(Hospital.City))]
    public ICollection<Hospital> Hospitals { get; set; } = new List<Hospital>();
}
