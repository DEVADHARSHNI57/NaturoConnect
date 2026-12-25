using NaturoConnect.Infrastructure.Data;
using NaturoConnect.Domain.Entities;
using NaturoConnect.Application.Repositories;

namespace NaturoConnect.Infrastructure.Repositories;

public class HospitalRepository(ApplicationDbContext context)
    : Repository<Hospital>(context), IHospitalRepository;
