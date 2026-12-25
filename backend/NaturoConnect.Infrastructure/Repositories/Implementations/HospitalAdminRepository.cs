using NaturoConnect.Infrastructure.Data;
using NaturoConnect.Domain.Entities;
using NaturoConnect.Application.Repositories;

namespace NaturoConnect.Infrastructure.Repositories;

public class HospitalAdminRepository(ApplicationDbContext context)
    : Repository<HospitalAdmin>(context), IHospitalAdminRepository;
