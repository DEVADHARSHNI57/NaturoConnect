using naturoConnect_backend.Models;

namespace naturoConnect_backend.Repositories.Interfaces;

public interface IDoctorRepository : IRepository<Doctor>
{
    Task<IReadOnlyList<Doctor>> GetByHospitalIdAsync(
        int hospitalId,
        CancellationToken cancellationToken = default);

    Task<Doctor?> GetDoctorDetailsByIdAsync(
        int doctorId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Doctor>> SearchBySpecializationAsync(
        string specialization,
        CancellationToken cancellationToken = default);

    Task<Doctor> AddDoctorAsync(Doctor doctor, CancellationToken cancellationToken = default);

    Task UpdateDoctorAsync(Doctor doctor, CancellationToken cancellationToken = default);

    Task RemoveDoctorAsync(Doctor doctor, CancellationToken cancellationToken = default);
}
