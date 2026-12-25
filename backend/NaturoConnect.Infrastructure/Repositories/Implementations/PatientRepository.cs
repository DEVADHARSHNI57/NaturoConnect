using NaturoConnect.Infrastructure.Data;
using NaturoConnect.Domain.Entities;
using NaturoConnect.Application.Repositories;

namespace NaturoConnect.Infrastructure.Repositories;

public class PatientRepository(ApplicationDbContext context)
    : Repository<Patient>(context), IPatientRepository;
