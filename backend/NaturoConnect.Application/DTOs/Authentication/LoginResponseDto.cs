namespace NaturoConnect.Application.DTOs.Authentication;

public class LoginResponseDto
{
    public string AccessToken { get; set; } = string.Empty;

    public UserResponseDto User { get; set; } = null!;
}
