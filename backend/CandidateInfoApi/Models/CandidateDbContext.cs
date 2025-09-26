using Microsoft.EntityFrameworkCore;

namespace CandidateInfoApi.Models
{
    public class CandidateDbContext : DbContext
    {
        public CandidateDbContext(DbContextOptions<CandidateDbContext> options) : base(options) { }
        public DbSet<CandidateProfile> Profiles { get; set; }
        public DbSet<LoginDetail> LoginDetails { get; set; }
    }
}
