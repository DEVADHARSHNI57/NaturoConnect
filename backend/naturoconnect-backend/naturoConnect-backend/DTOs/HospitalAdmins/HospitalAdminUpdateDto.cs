using System.ComponentModel.DataAnnotations;

namespace naturoConnect_backend.DTOs.HospitalAdmins;

public class HospitalAdminUpdateDto
{
    [StringLength(256)]
    public string? UserName { get; set; }

    [EmailAddress]
    [StringLength(256)]
    public string? Email { get; set; }

    [Phone]
    [StringLength(20)]
    public string? PhoneNumber { get; set; }
}
