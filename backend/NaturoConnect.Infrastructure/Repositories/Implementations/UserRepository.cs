using NaturoConnect.Infrastructure.Data;
using NaturoConnect.Domain.Entities;
using NaturoConnect.Application.Repositories;

namespace NaturoConnect.Infrastructure.Repositories;

public class UserRepository(ApplicationDbContext context)
    : Repository<User>(context), IUserRepository;
