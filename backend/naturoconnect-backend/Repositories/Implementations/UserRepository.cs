using naturoConnect_backend.Data;
using naturoConnect_backend.Models;
using naturoConnect_backend.Repositories.Interfaces;

namespace naturoConnect_backend.Repositories.Implementations;

public class UserRepository(ApplicationDbContext context)
    : Repository<User>(context), IUserRepository;
