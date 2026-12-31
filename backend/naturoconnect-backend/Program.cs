
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using NaturoConnect.Infrastructure.Data;
using NaturoConnect.Domain.Entities;
using NaturoConnect.API.Middlewares;
using NaturoConnect.Infrastructure.Repositories;
using NaturoConnect.Infrastructure.Services;
using NaturoConnect.Infrastructure.Services.Implementations.AI;
using NaturoConnect.Application.Repositories;
using NaturoConnect.Application.Services;

namespace NaturoConnect.API
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' was not found.");

            var jwtIssuer = builder.Configuration["Jwt:Issuer"]
                ?? throw new InvalidOperationException("JWT configuration 'Jwt:Issuer' is required.");
            var jwtAudience = builder.Configuration["Jwt:Audience"]
                ?? throw new InvalidOperationException("JWT configuration 'Jwt:Audience' is required.");
            var jwtSigningKey = builder.Configuration["Jwt:SigningKey"]
                ?? throw new InvalidOperationException("JWT configuration 'Jwt:SigningKey' is required.");
            var signingKeyBytes = Encoding.UTF8.GetBytes(jwtSigningKey);
            if (signingKeyBytes.Length < 32)
            {
                throw new InvalidOperationException("JWT signing key must be at least 32 bytes long.");
            }

            builder.Services.AddDbContext<ApplicationDbContext>(options =>
                options.UseSqlServer(connectionString));
            builder.Services
                .AddIdentity<User, Role>(options =>
                {
                    options.User.RequireUniqueEmail = true;
                    options.Password.RequiredLength = 8;
                    options.Lockout.AllowedForNewUsers = true;
                })
                .AddEntityFrameworkStores<ApplicationDbContext>()
                .AddDefaultTokenProviders();
            builder.Services
                .AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
                })
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidIssuer = jwtIssuer,
                        ValidateAudience = true,
                        ValidAudience = jwtAudience,
                        ValidateIssuerSigningKey = true,
                        IssuerSigningKey = new SymmetricSecurityKey(signingKeyBytes),
                        ValidateLifetime = true,
                        NameClaimType = System.Security.Claims.ClaimTypes.Name,
                        RoleClaimType = System.Security.Claims.ClaimTypes.Role
                    };
                });
            builder.Services.AddAuthorization();
            builder.Services.AddCors(options =>
            {
                options.AddPolicy("AngularDevelopment", policy =>
                {
                    policy
                        .WithOrigins("http://localhost:4200")
                        .AllowAnyHeader()
                        .AllowAnyMethod();
                });
            });
            builder.Services.AddScoped<IAuthService, AuthService>();
            builder.Services.AddScoped<IPatientService, PatientService>();
            builder.Services.AddScoped<IHospitalService, HospitalService>();
            builder.Services.AddScoped<IHospitalAdminService, HospitalAdminService>();
            builder.Services.AddHttpClient<IAiService, OllamaAiService>((serviceProvider, client) =>
            {
                var configuration = serviceProvider.GetRequiredService<IConfiguration>();
                var baseUrl = configuration["Ollama:BaseUrl"]
                    ?? throw new InvalidOperationException("Ollama configuration 'Ollama:BaseUrl' is required.");
                if (!Uri.TryCreate(baseUrl, UriKind.Absolute, out var baseAddress)
                    || (baseAddress.Scheme != Uri.UriSchemeHttp && baseAddress.Scheme != Uri.UriSchemeHttps))
                {
                    throw new InvalidOperationException("Ollama configuration 'Ollama:BaseUrl' must be an absolute HTTP or HTTPS URL.");
                }

                client.BaseAddress = baseAddress;
                // Streaming responses can legitimately run longer than HttpClient's default 100-second timeout.
                client.Timeout = Timeout.InfiniteTimeSpan;
            });
            builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
            builder.Services.AddScoped<IUserRepository, UserRepository>();
            builder.Services.AddScoped<IPatientRepository, PatientRepository>();
            builder.Services.AddScoped<IHospitalAdminRepository, HospitalAdminRepository>();
            builder.Services.AddScoped<IHospitalRepository, HospitalRepository>();
            builder.Services.AddScoped<IDoctorRepository, DoctorRepository>();
            builder.Services.AddControllers();
            // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
            builder.Services.AddOpenApi();

            var app = builder.Build();

            using (var scope = app.Services.CreateScope())
            {
                var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                await dbContext.Database.MigrateAsync();
                var seedResult = await HospitalSeeder.SeedAsync(dbContext);
                if (seedResult.StatesAdded > 0 || seedResult.CitiesAdded > 0 || seedResult.HospitalsAdded > 0)
                {
                    app.Logger.LogInformation(
                        "Seeded database: {States} state(s), {Cities} city/cities, {Hospitals} hospital(s).",
                        seedResult.StatesAdded,
                        seedResult.CitiesAdded,
                        seedResult.HospitalsAdded);
                }
            }

            // Configure the HTTP request pipeline.
            app.UseMiddleware<ExceptionHandlingMiddleware>();

            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
            }

            app.UseRouting();
            app.UseCors("AngularDevelopment");
            app.UseAuthentication();
            app.UseAuthorization();


            app.MapControllers();

            app.Run();
        }
    }
}
