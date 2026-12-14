using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.AspNetCore.Identity;

namespace naturoConnect_backend.Models;

public class User : IdentityUser<int>
{
    [InverseProperty(nameof(Patient.User))]
    public Patient? Patient { get; set; }

    [InverseProperty(nameof(HospitalAdmin.User))]
    public HospitalAdmin? HospitalAdmin { get; set; }
}
