

using Microsoft.AspNetCore.Mvc;
using CandidateInfoApi.Models;
using System.IO;
using System.Net.Mail;
using System.Net;
using System.Text;



namespace CandidateInfoApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProfileController : ControllerBase
    {
        private readonly CandidateDbContext _db;
        public ProfileController(CandidateDbContext db) => _db = db;


        // Admin: Filter candidate profiles by user email
        [HttpGet("by-user")]
        public IActionResult GetProfilesByUser([FromQuery] string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return BadRequest(new { success = false, message = "Email is required." });
            var profiles = _db.Profiles.Where(p => p.Email == email).ToList();
            return Ok(profiles);
        }

        [HttpGet("check-contact")]
public IActionResult CheckContact(string number)
{
    var exists = _db.Profiles.Any(p => p.ContactNumber == number);
    return Ok(new { exists });
}


        // Admin: Bulk upload candidate profiles
        [HttpPost("bulk-upload")]
        public IActionResult BulkUploadProfiles([
            FromBody] List<CandidateProfile> profiles,
            [FromHeader(Name = "X-Admin-Email")] string adminEmail)
        {
            // Only admin can bulk upload
            var admin = _db.LoginDetails.FirstOrDefault(u => u.Email == adminEmail && u.IsAdmin);
            var logDir = Path.Combine(Directory.GetCurrentDirectory(), "BulkUploadLogs");
            if (!Directory.Exists(logDir)) Directory.CreateDirectory(logDir);
            if (admin == null)
            {
                var errorFile = Path.Combine(logDir, $"bulk_upload_error_{DateTime.Now:yyyyMMdd_HHmmss}.txt");
                var errorText = $"Timestamp: {DateTime.Now:yyyy-MM-dd HH:mm:ss}\nAdmin: {adminEmail}\nError: Bulk upload failed: Only admin can bulk upload profiles.\n";
                System.IO.File.WriteAllText(errorFile, errorText);
                return Unauthorized(new { success = false, message = "Only admin can bulk upload profiles." });
            }
            if (profiles == null || profiles.Count == 0)
            {
                var errorFile = Path.Combine(logDir, $"bulk_upload_error_{DateTime.Now:yyyyMMdd_HHmmss}.txt");
                var errorText = $"Timestamp: {DateTime.Now:yyyy-MM-dd HH:mm:ss}\nAdmin: {adminEmail}\nError: Bulk upload failed: No profiles provided.\n";
                System.IO.File.WriteAllText(errorFile, errorText);
                return BadRequest(new { success = false, message = "No profiles provided." });
            }
            try
            {
                _db.Profiles.AddRange(profiles);
                _db.SaveChanges();
                var logFile = Path.Combine(logDir, $"bulk_upload_{DateTime.Now:yyyyMMdd_HHmmss}.txt");
                var logText = $"Timestamp: {DateTime.Now:yyyy-MM-dd HH:mm:ss}\nAdmin: {adminEmail}\nCount: {profiles.Count}\n";
                System.IO.File.WriteAllText(logFile, logText);
                return Ok(new { success = true, message = $"{profiles.Count} profiles uploaded." });
            }
            catch (Exception ex)
            {
                var errorFile = Path.Combine(logDir, $"bulk_upload_error_{DateTime.Now:yyyyMMdd_HHmmss}.txt");
                var errorText = $"Timestamp: {DateTime.Now:yyyy-MM-dd HH:mm:ss}\nAdmin: {adminEmail}\nError: Bulk upload failed: {ex.Message}\n";
                System.IO.File.WriteAllText(errorFile, errorText);
                return StatusCode(500, new { success = false, message = "Bulk upload failed.", error = ex.Message });
            }
        }

        [HttpPost]
        public IActionResult SubmitProfile([FromBody] CandidateProfile profile, [FromHeader(Name = "X-User-Email")] string userEmail)
        {
            profile.UpdatedBy = userEmail;
            _db.Profiles.Add(profile);
            _db.SaveChanges();
            return Ok(new { success = true, message = "Profile submitted successfully" });
        }

        [HttpGet]
        public IActionResult GetProfiles()
        {
            var profiles = _db.Profiles.ToList();
            return Ok(profiles);
        }
        [HttpPut("{id}")]
        public IActionResult UpdateProfile(int id, [FromBody] CandidateProfile updated, [FromHeader(Name = "X-User-Email")] string userEmail)
        {
            var profile = _db.Profiles.Find(id);
            if (profile == null) return NotFound();
            profile.CandidateName = updated.CandidateName;
            profile.JobTitle = updated.JobTitle;
            profile.CompanyName = updated.CompanyName;
            profile.Qualification = updated.Qualification;
            profile.Location = updated.Location;
            profile.Passout = updated.Passout;
            profile.ExperienceType = updated.ExperienceType;
            profile.ContactNumber = updated.ContactNumber;
            profile.Email = updated.Email;
            profile.Date = updated.Date;
            profile.InterviewDate = updated.InterviewDate;
            profile.ApplicationStatus = updated.ApplicationStatus;
            profile.Status = updated.Status;
            profile.SelectedJobPortal = updated.SelectedJobPortal;
            profile.Notes = updated.Notes;
            profile.UpdatedBy = userEmail;
            _db.SaveChanges();
            return Ok(new { success = true });
        }

        [HttpDelete("{id}")]
        public IActionResult DeleteProfile(int id)
        {
            var profile = _db.Profiles.Find(id);
            if (profile == null) return NotFound();
            _db.Profiles.Remove(profile);
            _db.SaveChanges();
            return Ok(new { success = true });
        }

        // Dashboard: Get candidate details for past 2 days with specific statuses
        [HttpGet("dashboard")]
        public IActionResult GetDashboardData([FromQuery] string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return BadRequest(new { success = false, message = "Email is required." });

            // Calculate date range for past 2 days
            var currentDate = DateTime.Now.Date;
            var twoDaysAgo = currentDate.AddDays(-2);
var oneMonthAgo = DateTime.UtcNow.AddMonths(-1);
            var today = DateTime.UtcNow;
            // Filter statuses we want to show in dashboard
            var targetStatuses = new[] { "Interested - Pending", "Interview Scheduled",  "Shortlisted", "Offer Accepted - Joined" };

            // Get profiles for the user within date range and specific statuses
            var dashboardProfiles = _db.Profiles
                .Where(p => p.UpdatedBy == email) // Show profiles created/updated by user
             // filter record for one month
                .Where(p => string.Compare(p.Date, oneMonthAgo.ToString("o")) >= 0 && string.Compare(p.Date, today.ToString("o")) <= 0)
                //filter the record for past 2 days
               // .Where(p => string.Compare(p.Date, twoDaysAgo.ToString("yyyy-MM-dd")) >= 0 && string.Compare(p.Date, currentDate.ToString("yyyy-MM-dd")) <= 0)


                .Where(p => targetStatuses.Contains(p.ApplicationStatus))
                .OrderByDescending(p => p.Date)
                .ToList();

            return Ok(dashboardProfiles);
        }

        // Send dashboard email summary
        [HttpPost("send-dashboard-email")]
        public IActionResult SendDashboardEmail([FromBody] EmailRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email))
                return BadRequest(new { success = false, message = "Email is required." });

            try
            {
                // Get dashboard data
                var currentDate = DateTime.Now.Date;
                var twoDaysAgo = currentDate.AddDays(-2);
                var targetStatuses = new[] { "Interested - Pending", "Interview Scheduled",  "Shortlisted", "Offer Accepted - Joined" };

                var dashboardProfiles = _db.Profiles
                    .Where(p => p.UpdatedBy == request.Email || p.Email == request.Email)
                    .Where(p => DateTime.Parse(p.Date).Date >= twoDaysAgo && DateTime.Parse(p.Date).Date <= currentDate)
                    .Where(p => targetStatuses.Contains(p.ApplicationStatus))
                    .OrderByDescending(p => p.Date)
                    .ToList();

                // Create email content
                var emailBody = CreateDashboardEmailBody(dashboardProfiles, request.Email);

                // Send email (Note: Configure SMTP settings in production)
                // For now, we'll just log the email content and return success
                var logDir = Path.Combine(Directory.GetCurrentDirectory(), "BulkUploadLogs");
                if (!Directory.Exists(logDir)) Directory.CreateDirectory(logDir);
                
                var emailLogFile = Path.Combine(logDir, $"dashboard_email_{DateTime.Now:yyyyMMdd_HHmmss}.txt");
                var emailLogContent = $"Timestamp: {DateTime.Now:yyyy-MM-dd HH:mm:ss}\nTo: {request.Email}\nSubject: Dashboard Summary - Recent Candidate Activity\n\nEmail Body:\n{emailBody}";
                System.IO.File.WriteAllText(emailLogFile, emailLogContent);

                return Ok(new { success = true, message = "Dashboard email summary has been logged. In production, this would be sent via email." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Failed to send email summary.", error = ex.Message });
            }
        }

        private string CreateDashboardEmailBody(List<CandidateProfile> profiles, string userEmail)
        {
            var sb = new StringBuilder();
            sb.AppendLine($"Dear {userEmail},");
            sb.AppendLine();
            sb.AppendLine("Here is your dashboard summary for the past 2 days:");
            sb.AppendLine();

            if (profiles.Count == 0)
            {
                sb.AppendLine("No recent activity found with status \"Interested - Pending\", \"Interview Scheduled\",  \"Shortlisted\", \"Offer Accepted - Joined\".");
            }
            else
            {
                sb.AppendLine($"Total Candidates: {profiles.Count}");
                sb.AppendLine($"No Response: {profiles.Count(p => p.ApplicationStatus == "No Response")}");
                sb.AppendLine($"Pending: {profiles.Count(p => p.ApplicationStatus == "Interested - Pending")}");
                sb.AppendLine($"Interview Scheduled: {profiles.Count(p => p.ApplicationStatus == "Interview Scheduled")}");
                sb.AppendLine($"CV - Submitted to HR: {profiles.Count(p => p.ApplicationStatus == "CV - Submitted to HR")}");
                sb.AppendLine($"Shortlisted: {profiles.Count(p => p.ApplicationStatus == "Shortlisted")}");
                sb.AppendLine($"Offer Accepted - Joined: {profiles.Count(p => p.ApplicationStatus == "Offer Accepted - Joined")}");
                sb.AppendLine();
                sb.AppendLine("Candidate Details:");
                sb.AppendLine("==================");

                foreach (var profile in profiles)
                {
                    sb.AppendLine($"Name: {profile.CandidateName}");
                    sb.AppendLine($"Job Title: {profile.JobTitle}");
                    sb.AppendLine($"Company: {profile.CompanyName}");
                    sb.AppendLine($"Contact: {profile.ContactNumber}");
                    sb.AppendLine($"Date: {profile.Date}");
                    sb.AppendLine($"Status: {profile.ApplicationStatus}");
                    if (!string.IsNullOrEmpty(profile.InterviewDate))
                        sb.AppendLine($"Interview Date: {profile.InterviewDate}");
                    sb.AppendLine("---");
                }
            }

            sb.AppendLine();
            sb.AppendLine("Best regards,");
            sb.AppendLine("Candidate Management System");

            return sb.ToString();
        }

        public class EmailRequest
        {
            public required string Email { get; set; }
        }
    }
}
