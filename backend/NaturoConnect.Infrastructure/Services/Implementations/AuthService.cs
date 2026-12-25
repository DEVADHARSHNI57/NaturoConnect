using System.ComponentModel.DataAnnotations;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using NaturoConnect.Application.DTOs.Authentication;
using NaturoConnect.Domain.Entities;
using NaturoConnect.Application.Services;

namespace NaturoConnect.Infrastructure.Services;

public class AuthService : IAuthService
{
    private const string PatientRole = "Patient";
    private static readonly string[] SupportedRoles = ["Patient", "HospitalAdmin", "SuperAdmin"];

    private readonly UserManager<User> _userManager;
    private readonly SignInManager<User> _signInManager;
    private readonly RoleManager<Role> _roleManager;
    private readonly IConfiguration _configuration;

    public AuthService(
        UserManager<User> userManager,
        SignInManager<User> signInManager,
        RoleManager<Role> roleManager,
        IConfiguration configuration)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _roleManager = roleManager;
        _configuration = configuration;
    }

    public async Task<IdentityResult> RegisterAsync(
        RegisterDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        cancellationToken.ThrowIfCancellationRequested();
        Validate(request);

        if (await _userManager.FindByEmailAsync(request.Email) is not null)
        {
            return IdentityResult.Failed(new IdentityError
            {
                Code = "DuplicateEmail",
                Description = "An account with this email address already exists."
            });
        }

        foreach (var roleName in SupportedRoles)
        {
            if (await _roleManager.RoleExistsAsync(roleName))
            {
                continue;
            }

            var roleResult = await _roleManager.CreateAsync(new Role { Name = roleName });
            if (!roleResult.Succeeded && !await _roleManager.RoleExistsAsync(roleName))
            {
                return roleResult;
            }
        }

        var user = new User
        {
            UserName = request.UserName.Trim(),
            Email = request.Email.Trim(),
            PhoneNumber = request.PhoneNumber?.Trim()
        };

        var createResult = await _userManager.CreateAsync(user, request.Password);
        if (!createResult.Succeeded)
        {
            return createResult;
        }

        var roleAssignment = await _userManager.AddToRoleAsync(user, PatientRole);
        if (roleAssignment.Succeeded)
        {
            return IdentityResult.Success;
        }

        var rollbackResult = await _userManager.DeleteAsync(user);
        if (!rollbackResult.Succeeded)
        {
            throw new InvalidOperationException(
                "Role assignment failed and the newly created user could not be removed.");
        }

        return roleAssignment;
    }

    public async Task<LoginResponseDto?> LoginAsync(
        LoginDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        cancellationToken.ThrowIfCancellationRequested();
        Validate(request);

        var user = await _userManager.FindByEmailAsync(request.Email.Trim());
        if (user is null)
        {
            return null;
        }

        var signInResult = await _signInManager.CheckPasswordSignInAsync(
            user,
            request.Password,
            lockoutOnFailure: true);

        if (!signInResult.Succeeded)
        {
            return null;
        }

        var roles = await _userManager.GetRolesAsync(user);
        var token = GenerateAccessToken(user, roles);

        return new LoginResponseDto
        {
            AccessToken = token,
            User = ToUserResponse(user)
        };
    }

    public async Task<UserResponseDto> GetAuthenticatedUserAsync(
        ClaimsPrincipal principal,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(principal);
        cancellationToken.ThrowIfCancellationRequested();

        var user = await _userManager.GetUserAsync(principal)
            ?? throw new UnauthorizedAccessException("The authenticated user could not be found.");

        return ToUserResponse(user);
    }

    public async Task<IdentityResult> ChangePasswordAsync(
        ClaimsPrincipal principal,
        ChangePasswordDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(principal);
        ArgumentNullException.ThrowIfNull(request);
        cancellationToken.ThrowIfCancellationRequested();
        Validate(request);

        var user = await _userManager.GetUserAsync(principal)
            ?? throw new UnauthorizedAccessException("The authenticated user could not be found.");

        return await _userManager.ChangePasswordAsync(user, request.CurrentPassword, request.NewPassword);
    }

    private string GenerateAccessToken(User user, IEnumerable<string> roles)
    {
        var issuer = GetRequiredJwtSetting("Issuer");
        var audience = GetRequiredJwtSetting("Audience");
        var signingKey = GetRequiredJwtSetting("SigningKey");
        var keyBytes = Encoding.UTF8.GetBytes(signingKey);

        if (keyBytes.Length < 32)
        {
            throw new InvalidOperationException("JWT signing key must be at least 32 bytes long.");
        }

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
            new(ClaimTypes.Name, user.UserName ?? string.Empty)
        };

        claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(keyBytes),
            SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(60),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private string GetRequiredJwtSetting(string name)
    {
        return _configuration[$"Jwt:{name}"]
            ?? throw new InvalidOperationException($"JWT configuration value 'Jwt:{name}' is required.");
    }

    private static UserResponseDto ToUserResponse(User user)
    {
        return new UserResponseDto
        {
            Id = user.Id,
            UserName = user.UserName,
            Email = user.Email,
            PhoneNumber = user.PhoneNumber
        };
    }

    private static void Validate(object request)
    {
        var validationResults = new List<ValidationResult>();
        if (!Validator.TryValidateObject(
                request,
                new ValidationContext(request),
                validationResults,
                validateAllProperties: true))
        {
            var errors = string.Join(" ", validationResults.Select(result => result.ErrorMessage));
            throw new ValidationException(errors);
        }
    }
}
