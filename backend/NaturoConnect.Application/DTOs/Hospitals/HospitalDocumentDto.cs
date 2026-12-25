using System.ComponentModel.DataAnnotations;

namespace NaturoConnect.Application.DTOs.Hospitals;

public class HospitalDocumentDto
{
    [Range(1, int.MaxValue)]
    public int HospitalId { get; set; }
}
