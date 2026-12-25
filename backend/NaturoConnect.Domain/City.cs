using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace NaturoConnect.Domain.Entities;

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

    [InverseProperty(nameof(State.Cities))]
    public State State { get; set; } = null!;

    [InverseProperty(nameof(Hospital.City))]
    public ICollection<Hospital> Hospitals { get; set; } = new List<Hospital>();
}
