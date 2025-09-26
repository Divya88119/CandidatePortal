using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CandidateInfoApi.Models
{
    public class StatusUpdate
    {[Key]
        public int StatusId { get; set; }

        [ForeignKey("ResumeDetail")]
        public int ResumeId { get; set; }
        public ResumeDetail ResumeDetail { get; set; }

        [Required]
        public string ApplicationStatus { get; set; } // Validate against enum manually or via service

        public string JobRoleReferredTo { get; set; }
        public string CompanyReferredTo { get; set; }
        public string LocationOffered { get; set; }
        public string OfferLetterStatus { get; set; }
        public string SelectedJobPortal { get; set; }

        public DateTime? InterviewDate { get; set; }
        public DateTime? DOJDate { get; set; }
        public string? Notes { get; set; }

        //public DateTime CreatedAt { get; set; }
        public DateTimeOffset CreatedAt { get; set; }
        public string CreatedBy { get; set; }

        //public DateTime UpdatedAt { get; set; }
        public DateTimeOffset UpdatedAt { get; set; }
        public string UpdatedBy { get; set; }
    }
}