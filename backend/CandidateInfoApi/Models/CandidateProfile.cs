namespace CandidateInfoApi.Models
{
    public class CandidateProfile
    {
        public int Id { get; set; }
        public required string CandidateName { get; set; }
        public required string JobTitle { get; set; }
        public required string CompanyName { get; set; }
        public required string Qualification { get; set; }
        public required string Location { get; set; }
        public required string Passout { get; set; }
        public required string ExperienceType { get; set; }
        public required string ContactNumber { get; set; }
        public required string Email { get; set; }
        public string? UpdatedBy { get; set; } // Email of user who updated this profile
        public required string Date { get; set; }
        public string? InterviewDate { get; set; }
        public string? DojDate { get; set; }
        public required string ApplicationStatus { get; set; }
        public string? Status { get; set; }
        public string? SelectedJobPortal { get; set; }
        public string? Notes { get; set; }
    }
}
