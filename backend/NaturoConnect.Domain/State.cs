using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace NaturoConnect.Domain.Entities;

[Index(nameof(Name), IsUnique = true)]
public class State
{
    [Key]
    public int StateId { get; set; }

    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [StringLength(10)]
    public string? Code { get; set; }

    public ICollection<City> Cities { get; set; } = new List<City>();
}
