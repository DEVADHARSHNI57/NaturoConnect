using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using NaturoConnect.Domain.Entities;

namespace NaturoConnect.Infrastructure.Data;

public class ApplicationDbContext : IdentityDbContext<User, Role, int>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Patient> Patients => Set<Patient>();

    public DbSet<Doctor> Doctors => Set<Doctor>();

    public DbSet<HospitalAdmin> HospitalAdmins => Set<HospitalAdmin>();

    public DbSet<Hospital> Hospitals => Set<Hospital>();

    public DbSet<State> States => Set<State>();

    public DbSet<City> Cities => Set<City>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>().HasKey(user => user.Id);
        modelBuilder.Entity<Role>().HasKey(role => role.Id);
        modelBuilder.Entity<Patient>().HasKey(patient => patient.PatientId);
        modelBuilder.Entity<HospitalAdmin>().HasKey(admin => admin.HospitalAdminId);
        modelBuilder.Entity<Hospital>().HasKey(hospital => hospital.HospitalId);
        modelBuilder.Entity<State>().HasKey(state => state.StateId);
        modelBuilder.Entity<City>().HasKey(city => city.CityId);

        modelBuilder.Entity<User>()
            .HasOne(user => user.Patient)
            .WithOne(patient => patient.User)
            .HasForeignKey<Patient>(patient => patient.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<User>()
            .HasOne(user => user.HospitalAdmin)
            .WithOne(admin => admin.User)
            .HasForeignKey<HospitalAdmin>(admin => admin.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<HospitalAdmin>()
            .HasOne(admin => admin.Hospital)
            .WithMany(hospital => hospital.HospitalAdmins)
            .HasForeignKey(admin => admin.HospitalId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Doctor>()
            .HasOne(doctor => doctor.Hospital)
            .WithMany(hospital => hospital.Doctors)
            .HasForeignKey(doctor => doctor.HospitalId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<State>()
            .HasMany(state => state.Cities)
            .WithOne(city => city.State)
            .HasForeignKey(city => city.StateId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<City>()
            .HasMany(city => city.Hospitals)
            .WithOne(hospital => hospital.City)
            .HasForeignKey(hospital => hospital.CityId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
