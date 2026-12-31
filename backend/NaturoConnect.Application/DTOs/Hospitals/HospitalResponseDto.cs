namespace NaturoConnect.Application.DTOs.Hospitals;

public class HospitalResponseDto
{
    public int HospitalId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Address { get; set; } = string.Empty;

    public string? Phone { get; set; }

    public int CityId { get; set; }

    public string CityName { get; set; } = string.Empty;

    public string StateName { get; set; } = string.Empty;

    public string? StateCode { get; set; }
}
