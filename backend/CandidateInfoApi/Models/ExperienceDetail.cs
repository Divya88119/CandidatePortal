using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CandidateInfoApi.Models
{
    public class ExperienceDetail
    {
        [Key]
        public int ExperienceId { get; set; }

        [ForeignKey("ResumeDetail")]
        public int ResumeId { get; set; }
        public ResumeDetail ResumeDetail { get; set; }

        public int? YearsOfExperience { get; set; }
        public string? Designation { get; set; }
        public string? CurrentCompany { get; set; }
        public string? NoticePeriod { get; set; }
        public decimal? CurrentCTC { get; set; }
        public decimal? ExpectedCTC { get; set; }
    }
}





