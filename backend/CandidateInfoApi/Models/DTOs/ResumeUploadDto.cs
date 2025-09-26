using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using CandidateInfoApi.Models;
using CandidateInfoApi.Models.DTOs;
using System.IO;
namespace CandidateInfoApi.Models.DTOs
{
    public class ResumeUploadDto : IValidatableObject

    {
        // 📎 Resume file
        public IFormFile? ResumeFile { get; set; } // Nullable


        // 📄 ResumeDetail fields
        public bool ResumeNotAvailable { get; set; }

        public string ContactNumber { get; set; }
        public string CandidateName { get; set; }
        public string Qualification { get; set; }
        public string Passout { get; set; }
        public string ExperienceType { get; set; } = "Fresher";
        public string Skills { get; set; }
        public string LocationPreference { get; set; }
        public bool WillingToRelocate { get; set; }
        public string Email { get; set; }
        public string CreatedBy { get; set; }
        public string? ResumeFilePath { get; set; } // ✅ Add this


        // 🧠 ExperienceDetail fields
        public int? YearsOfExperience { get; set; }
        public string? Designation { get; set; }
        public string? CurrentCompany { get; set; }
        public string? NoticePeriod { get; set; }
        public decimal? CurrentCTC { get; set; }
        public decimal? ExpectedCTC { get; set; }

        // 📌 StatusUpdate fields
        public string ApplicationStatus { get; set; }
        public string JobRoleReferredTo { get; set; }
        public string CompanyReferredTo { get; set; }
        public string LocationOffered { get; set; }
        public string OfferLetterStatus { get; set; }
        public string SelectedJobPortal { get; set; }
        public DateTime? InterviewDate { get; set; }
        public DateTime? DOJDate { get; set; }
        public string? Notes { get; set; }

        public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
        {
            if (ExperienceType == "Experience")
            {
                if (string.IsNullOrWhiteSpace(Designation))
                    yield return new ValidationResult("The Designation field is required.", new[] { nameof(Designation) });

                if (string.IsNullOrWhiteSpace(CurrentCompany))
                    yield return new ValidationResult("The CurrentCompany field is required.", new[] { nameof(CurrentCompany) });

                if (string.IsNullOrWhiteSpace(NoticePeriod))
                    yield return new ValidationResult("The NoticePeriod field is required.", new[] { nameof(NoticePeriod) });

                if (string.IsNullOrWhiteSpace(Notes))
                    yield return new ValidationResult("The Notes field is required.", new[] { nameof(Notes) });
            }
        }


    }

}