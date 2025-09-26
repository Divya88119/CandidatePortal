using System.ComponentModel.DataAnnotations;

public class PopupResumeDetailsDto : IValidatableObject
{
    [Required]
    public string CandidateName { get; set; }

    [Required]
    public string ContactNumber { get; set; }

    [Required]
    public string Qualification { get; set; }

    [Required]
    public string Passout { get; set; }

    [Required]
    public string ExperienceType { get; set; } // "Fresher" or "Experience"

    public string Skills { get; set; }

    [Required]
    public string LocationPreference { get; set; }

    public bool WillingToRelocate { get; set; }

    [Required]
    public string Email { get; set; }

    public string CreatedBy { get; set; }

    // ExperienceDetail
    public int? YearsOfExperience { get; set; }
    public string? Designation { get; set; }
    public string? CurrentCompany { get; set; }
    public string? NoticePeriod { get; set; }
    public decimal? CurrentCTC { get; set; }
    public decimal? ExpectedCTC { get; set; }

    // StatusUpdate
    [Required]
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
                yield return new ValidationResult("Designation is required for experienced candidates.", new[] { nameof(Designation) });

            if (string.IsNullOrWhiteSpace(CurrentCompany))
                yield return new ValidationResult("CurrentCompany is required for experienced candidates.", new[] { nameof(CurrentCompany) });

            if (string.IsNullOrWhiteSpace(NoticePeriod))
                yield return new ValidationResult("NoticePeriod is required for experienced candidates.", new[] { nameof(NoticePeriod) });
        }
    }
}