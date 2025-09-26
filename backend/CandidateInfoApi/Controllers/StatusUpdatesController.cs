
using Microsoft.AspNetCore.Mvc;
using CandidateInfoApi.Models;
using System.IO;
using System.Net.Mail;
using System.Net;
using System.Text;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;




namespace CandidateInfoApi.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class StatusUpdatesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public StatusUpdatesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("{resumeId}")]
        public async Task<IActionResult> GetByResume(int resumeId)
        {
            var updates = await _context.StatusUpdates
                .Where(s => s.ResumeId == resumeId)
                .ToListAsync();
            return Ok(updates);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] StatusUpdate model)
        {
            var userEmail = User.FindFirstValue(ClaimTypes.Email) ?? "unknown";

            model.CreatedAt = DateTime.UtcNow;
            model.UpdatedAt = DateTime.UtcNow;
            model.CreatedBy = userEmail;
            model.UpdatedBy = userEmail;

            _context.StatusUpdates.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }
    }
}