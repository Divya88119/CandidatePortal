using System.ComponentModel.DataAnnotations;

namespace CandidateInfoApi.Models
{
    public class ResumeDetail
    {
        [Key]
        public int ResumeId { get; set; }

        [Required]
        public string ContactNumber { get; set; }

        [Required]
        public string CandidateName { get; set; }

        [Required]
        public string Qualification { get; set; }

        [Required]
        public string Passout { get; set; }

        [Required]
        public string ExperienceType { get; set; } // "Fresher" or "Experience"

        public string Skills { get; set; }

        public string ResumeFilePath { get; set; }

        [Required]
        public string LocationPreference { get; set; }

        public bool WillingToRelocate { get; set; }

        [Required]
        public string Email { get; set; }

        public DateTimeOffset CreatedAt { get; set; }
        public string CreatedBy { get; set; }

        //public DateTime UpdatedAt { get; set; }
        public DateTimeOffset UpdatedAt { get; set; }
        public string UpdatedBy { get; set; }

        public ExperienceDetail ExperienceDetail { get; set; }
        //public ICollection<ExperienceDetail> ExperienceDetails { get; set; }
        public ICollection<StatusUpdate> StatusUpdates { get; set; }
    }

}
