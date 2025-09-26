using System.ComponentModel.DataAnnotations;

namespace CandidateInfoApi.Models
{
    public class LoginDetail
    {
        [Key]
        public int Id { get; set; }
        [Required]
        public string Email { get; set; }
        [Required]
        public string PasswordHash { get; set; }
        public bool IsAdmin { get; set; } = false;
    }
}
