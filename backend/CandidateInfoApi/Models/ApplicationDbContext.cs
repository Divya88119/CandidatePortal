using Microsoft.EntityFrameworkCore;

namespace CandidateInfoApi.Models
{
        public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

        public DbSet<ResumeDetail> ResumeDetails { get; set; }
        public DbSet<StatusUpdate> StatusUpdates { get; set; }
        public DbSet<LoginDetail> LoginDetails { get; set; }
        public DbSet<ExperienceDetail> ExperienceDetails { get; set; }


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<ResumeDetail>()
                .HasMany(r => r.StatusUpdates)
                .WithOne(s => s.ResumeDetail)
                .HasForeignKey(s => s.ResumeId);

            modelBuilder.Entity<StatusUpdate>()
        .Property(s => s.UpdatedAt)
        .HasColumnType("datetimeoffset")
        .IsRequired();
            modelBuilder.Entity<StatusUpdate>()
            .Property(s => s.CreatedAt)
            .HasColumnType("datetimeoffset")
            .IsRequired();

            modelBuilder.Entity<ResumeDetail>()
        .Property(s => s.UpdatedAt)
        .HasColumnType("datetimeoffset")
        .IsRequired();
            modelBuilder.Entity<ResumeDetail>()
            .Property(s => s.CreatedAt)
            .HasColumnType("datetimeoffset")
            .IsRequired();


        }
    }
}