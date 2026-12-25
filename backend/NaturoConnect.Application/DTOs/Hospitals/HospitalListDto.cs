namespace NaturoConnect.Application.DTOs.Hospitals;

public class HospitalListDto
{
    public int HospitalId { get; set; }

    public string Name { get; set; } = string.Empty;

    public int CityId { get; set; }
}
