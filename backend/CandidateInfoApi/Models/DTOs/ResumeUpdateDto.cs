public class ResumeUpdateDto
{
    public int ResumeId { get; set; }
    public string ContactNumber { get; set; }
    public string CandidateName { get; set; }
    public string Qualification { get; set; }
    public string Passout { get; set; }
    public string ExperienceType { get; set; }
    public string Skills { get; set; }
    public string LocationPreference { get; set; }
    public bool WillingToRelocate { get; set; }
    public string Email { get; set; }
    public string UpdatedBy { get; set; }

    public ExperienceDetailDto ExperienceDetail { get; set; }
    public List<StatusUpdateDto> StatusUpdates { get; set; }
}

public class ExperienceDetailDto
{
    public int? ExperienceId { get; set; }
    public int ResumeId { get; set; }
    public int? YearsOfExperience { get; set; }
    public string? Designation { get; set; }
    public string? CurrentCompany { get; set; }
    public string? NoticePeriod { get; set; }
    public decimal? CurrentCTC { get; set; }
    public decimal? ExpectedCTC { get; set; }
}

public class StatusUpdateDto
{
    public int? StatusId { get; set; }
    public int ResumeId { get; set; }
    public string ApplicationStatus { get; set; }
    public string JobRoleReferredTo { get; set; }
    public string CompanyReferredTo { get; set; }
    public string LocationOffered { get; set; }
    public string OfferLetterStatus { get; set; }
    public string SelectedJobPortal { get; set; }
    public DateTime? InterviewDate { get; set; }
    public DateTime? DOJDate { get; set; }
    public string? Notes { get; set; }
    public string CreatedBy { get; set; }
    public string UpdatedBy { get; set; }
}