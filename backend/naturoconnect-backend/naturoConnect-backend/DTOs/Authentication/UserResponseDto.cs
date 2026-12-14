namespace naturoConnect_backend.DTOs.Authentication;

public class UserResponseDto
{
    public int Id { get; set; }

    public string? UserName { get; set; }

    public string? Email { get; set; }

    public string? PhoneNumber { get; set; }
}
