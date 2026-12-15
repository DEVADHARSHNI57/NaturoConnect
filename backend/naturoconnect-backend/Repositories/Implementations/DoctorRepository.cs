using Microsoft.EntityFrameworkCore;
using naturoConnect_backend.Data;
using naturoConnect_backend.Models;
using naturoConnect_backend.Repositories.Interfaces;

namespace naturoConnect_backend.Repositories.Implementations;

public class DoctorRepository : Repository<Doctor>, IDoctorRepository
{
    private readonly ApplicationDbContext _context;

    public DoctorRepository(ApplicationDbContext context)
        : base(context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<Doctor>> GetByHospitalIdAsync(
        int hospitalId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Doctors
            .AsNoTracking()
            .Where(doctor => doctor.HospitalId == hospitalId)
            .ToListAsync(cancellationToken);
    }

    public async Task<Doctor?> GetDoctorDetailsByIdAsync(
        int doctorId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Doctors
            .AsNoTracking()
            .Include(doctor => doctor.Hospital)
            .SingleOrDefaultAsync(doctor => doctor.DoctorId == doctorId, cancellationToken);
    }

    public async Task<IReadOnlyList<Doctor>> SearchBySpecializationAsync(
        string specialization,
        CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(specialization);

        var searchTerm = specialization.Trim();
        return await _context.Doctors
            .AsNoTracking()
            .Where(doctor => doctor.Specialization.Contains(searchTerm))
            .ToListAsync(cancellationToken);
    }

    public Task<Doctor> AddDoctorAsync(Doctor doctor, CancellationToken cancellationToken = default)
    {
        return AddAsync(doctor, cancellationToken);
    }

    public Task UpdateDoctorAsync(Doctor doctor, CancellationToken cancellationToken = default)
    {
        return UpdateAsync(doctor, cancellationToken);
    }

    public Task RemoveDoctorAsync(Doctor doctor, CancellationToken cancellationToken = default)
    {
        return DeleteAsync(doctor, cancellationToken);
    }
}
