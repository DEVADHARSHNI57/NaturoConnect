namespace NaturoConnect.Application.DTOs.Hospitals;

public class HospitalResponseDto
{
    public int HospitalId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Address { get; set; } = string.Empty;

    public int CityId { get; set; }
}
