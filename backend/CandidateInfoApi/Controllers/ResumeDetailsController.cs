using System.IO;
using System.Net;
using System.Net.Mail;
using System.Security.Claims;
using System.Text;
using CandidateInfoApi.Models;
using CandidateInfoApi.Models.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace CandidateInfoApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ResumeDetailsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<ResumeDetailsController> _logger = LoggerFactory
            .Create(builder => builder.AddConsole())
            .CreateLogger<ResumeDetailsController>();
        private readonly IWebHostEnvironment _env; // Inject IWebHostEnvironment

        public ResumeDetailsController(ApplicationDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

[HttpPost("upload")]
public async Task<IActionResult> UploadResume([FromForm] ResumeUploadDto dto)
{
    if (!ModelState.IsValid)
        return BadRequest(ModelState);

    try
    {
        // 🔍 Check if candidate already exists
        var existingResume = await _context.ResumeDetails
            .FirstOrDefaultAsync(r => r.ContactNumber == dto.ContactNumber);

        ResumeDetail resume;

        if (existingResume != null)
        {
            // ✏️ Update existing ResumeDetail
            resume = existingResume;
            resume.CandidateName = dto.CandidateName;
            resume.Qualification = dto.Qualification;
            resume.Passout = dto.Passout;
            resume.ExperienceType = dto.ExperienceType;
            resume.Skills = dto.Skills;
            resume.LocationPreference = dto.LocationPreference;
            resume.WillingToRelocate = dto.WillingToRelocate;
            resume.UpdatedAt = DateTime.UtcNow;
            resume.UpdatedBy = dto.CreatedBy;

            // 📎 Handle resume file
            if (dto.ResumeFile != null && dto.ResumeFile.Length > 0)
            {
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "UploadedResumes");
                Directory.CreateDirectory(uploadsFolder);

                var fileName = $"{Guid.NewGuid()}_{Path.GetFileName(dto.ResumeFile.FileName)}";
                var filePath = Path.Combine(uploadsFolder, fileName);

                using var stream = new FileStream(filePath, FileMode.Create);
                await dto.ResumeFile.CopyToAsync(stream);

                resume.ResumeFilePath = filePath;
            }
            else
            {
                resume.ResumeFilePath = string.IsNullOrWhiteSpace(dto.ResumeFilePath)
                    ? resume.ResumeFilePath // retain existing
                    : dto.ResumeFilePath;
            }

            _context.ResumeDetails.Update(resume);
        }
        else
        {
            // 🆕 Create new ResumeDetail
            resume = new ResumeDetail
            {
                ContactNumber = dto.ContactNumber,
                CandidateName = dto.CandidateName,
                Qualification = dto.Qualification,
                Passout = dto.Passout,
                ExperienceType = dto.ExperienceType,
                Skills = dto.Skills,
                LocationPreference = dto.LocationPreference,
                WillingToRelocate = dto.WillingToRelocate,
                Email = dto.Email,
                CreatedAt = DateTime.UtcNow,
                CreatedBy = dto.CreatedBy,
                UpdatedAt = DateTime.UtcNow,
                UpdatedBy = dto.CreatedBy,
                ResumeFilePath = string.IsNullOrWhiteSpace(dto.ResumeFilePath)
                    ? "Resume not provided"
                    : dto.ResumeFilePath
            };

            if (dto.ResumeFile != null && dto.ResumeFile.Length > 0)
            {
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "UploadedResumes");
                Directory.CreateDirectory(uploadsFolder);

                var fileName = $"{Guid.NewGuid()}_{Path.GetFileName(dto.ResumeFile.FileName)}";
                var filePath = Path.Combine(uploadsFolder, fileName);

                using var stream = new FileStream(filePath, FileMode.Create);
                await dto.ResumeFile.CopyToAsync(stream);

                resume.ResumeFilePath = filePath;
            }

            _context.ResumeDetails.Add(resume);
            await _context.SaveChangesAsync(); // Save to get ResumeId
        }

        // 🧠 Update or Insert ExperienceDetail
        if (dto.ExperienceType == "Experience")
        {
            var existingExp = await _context.ExperienceDetails
                .FirstOrDefaultAsync(e => e.ResumeId == resume.ResumeId);

            if (existingExp != null)
            {
                existingExp.YearsOfExperience = dto.YearsOfExperience;
                existingExp.Designation = dto.Designation;
                existingExp.CurrentCompany = dto.CurrentCompany;
                existingExp.NoticePeriod = dto.NoticePeriod;
                existingExp.CurrentCTC = dto.CurrentCTC;
                existingExp.ExpectedCTC = dto.ExpectedCTC;

                _context.ExperienceDetails.Update(existingExp);
            }
            else
            {
                var experience = new ExperienceDetail
                {
                    ResumeId = resume.ResumeId,
                    YearsOfExperience = dto.YearsOfExperience,
                    Designation = dto.Designation,
                    CurrentCompany = dto.CurrentCompany,
                    NoticePeriod = dto.NoticePeriod,
                    CurrentCTC = dto.CurrentCTC,
                    ExpectedCTC = dto.ExpectedCTC
                };

                _context.ExperienceDetails.Add(experience);
            }
        }

        // 📌 Always add new StatusUpdate
        var statusUpdate = new StatusUpdate
        {
            ResumeId = resume.ResumeId,
            ApplicationStatus = dto.ApplicationStatus,
            JobRoleReferredTo = dto.JobRoleReferredTo,
            CompanyReferredTo = dto.CompanyReferredTo,
            LocationOffered = dto.LocationOffered,
            OfferLetterStatus = dto.OfferLetterStatus,
            SelectedJobPortal = dto.SelectedJobPortal,
            InterviewDate = dto.InterviewDate,
            DOJDate = dto.DOJDate,
            Notes = dto.Notes,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = dto.CreatedBy,
            UpdatedAt = DateTime.UtcNow,
            UpdatedBy = dto.CreatedBy
        };

        _context.StatusUpdates.Add(statusUpdate);
        await _context.SaveChangesAsync();

        return Ok(new { success = true, resumeId = resume.ResumeId });
    }
    catch (Exception ex)
    {
        _logger.LogError(ex, "Error uploading resume");
        return StatusCode(500, "Internal server error");
    }
}




        /*[HttpPost("upload")]
        public async Task<IActionResult> UploadResume([FromForm] ResumeUploadDto dto)
        {
            string filePath = null;

            if (!ModelState.IsValid)
                return BadRequest(ModelState);
            try
            {
                var resume = new ResumeDetail
                {
                    ContactNumber = dto.ContactNumber,
                    CandidateName = dto.CandidateName,
                    Qualification = dto.Qualification,
                    Passout = dto.Passout,
                    ExperienceType = dto.ExperienceType,
                    Skills = dto.Skills,
                    LocationPreference = dto.LocationPreference,
                    WillingToRelocate = dto.WillingToRelocate,
                    Email = dto.Email,
                    //ResumeFilePath = filePath,
                    CreatedAt = DateTime.UtcNow,
                    CreatedBy = dto.CreatedBy,
                    UpdatedAt = DateTime.UtcNow,
                    UpdatedBy = dto.CreatedBy,
                };
                if (dto.ResumeFile != null && dto.ResumeFile.Length > 0)
                {
                    if (string.IsNullOrWhiteSpace(_env.WebRootPath))
                    {
                        _logger.LogError("WebRootPath is null or empty.");
                        return StatusCode(
                            500,
                            "Server configuration error: WebRootPath is not set."
                        );
                    }

                   // var uploadsFolder = Path.Combine(_env.WebRootPath, "UploadedResumes");
                   var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "UploadedResumes");
                    Directory.CreateDirectory(uploadsFolder);

                    var fileName = $"{Guid.NewGuid()}_{dto.ResumeFile.FileName}";
                    filePath = Path.Combine(uploadsFolder, fileName);
                    if (
                        dto.ResumeFile == null
                        || string.IsNullOrWhiteSpace(dto.ResumeFile.FileName)
                    )
                    {
                        _logger.LogError("ResumeFile or its FileName is null.");
                        return BadRequest("Resume file is missing or invalid.");
                    }

                    using var stream = new FileStream(filePath, FileMode.Create);
                    _logger.LogInformation("Starting file copy...");

                    await dto.ResumeFile.CopyToAsync(stream);
                    _logger.LogInformation("File copy completed.");

                    resume.ResumeFilePath = filePath;
                }
                else
                {
                    // Use frontend-provided path or fallback
                    resume.ResumeFilePath = string.IsNullOrWhiteSpace(dto.ResumeFilePath)
                        ? "Resume not provided"
                        : dto.ResumeFilePath;
                }

                _context.ResumeDetails.Add(resume);
                await _context.SaveChangesAsync();

                if (dto.ExperienceType == "Experience")
                {
                    var experience = new ExperienceDetail
                    {
                        ResumeId = resume.ResumeId,
                        YearsOfExperience = dto.YearsOfExperience,
                        Designation = dto.Designation,
                        CurrentCompany = dto.CurrentCompany,
                        NoticePeriod = dto.NoticePeriod,
                        CurrentCTC = dto.CurrentCTC,
                        ExpectedCTC = dto.ExpectedCTC,
                    };

                    _context.ExperienceDetails.Add(experience);
                    await _context.SaveChangesAsync();
                }

                var statusUpdate = new StatusUpdate
                {
                    ResumeId = resume.ResumeId,
                    ApplicationStatus = dto.ApplicationStatus,
                    JobRoleReferredTo = dto.JobRoleReferredTo,
                    CompanyReferredTo = dto.CompanyReferredTo,
                    LocationOffered = dto.LocationOffered,
                    OfferLetterStatus = dto.OfferLetterStatus,
                    SelectedJobPortal = dto.SelectedJobPortal,
                    InterviewDate = dto.InterviewDate,
                    DOJDate = dto.DOJDate,
                    Notes = dto.Notes,
                    CreatedAt = DateTime.UtcNow,
                    CreatedBy = dto.CreatedBy,
                    UpdatedAt = DateTime.UtcNow,
                    UpdatedBy = dto.CreatedBy,
                };

                _context.StatusUpdates.Add(statusUpdate);
                // var cancellationTokenSource = new CancellationTokenSource(TimeSpan.FromSeconds(10));
                // await _context.SaveChangesAsync(cancellationTokenSource.Token);

                await _context.SaveChangesAsync();

                return Ok(new { success = true, resumeId = resume.ResumeId });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading resume");
                return StatusCode(500, "Internal server error");
            }
        }*/

      /*  [HttpPut("update")]
        public async Task<IActionResult> UpdateResume([FromBody] ResumeUpdateDto dto)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState
                    .Values.SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage);
                return BadRequest(errors);
            }

            var resume = await _context
                .ResumeDetails.Include(r => r.ExperienceDetail)
                .Include(r => r.StatusUpdates)
                .FirstOrDefaultAsync(r => r.ResumeId == dto.ResumeId);

            if (resume == null)
                return NotFound();

            // Update ResumeDetail
            resume.ContactNumber = dto.ContactNumber;
            resume.CandidateName = dto.CandidateName;
            resume.Qualification = dto.Qualification;
            resume.Passout = dto.Passout;
            resume.ExperienceType = dto.ExperienceType;
            resume.Skills = dto.Skills;
            resume.LocationPreference = dto.LocationPreference;
            resume.WillingToRelocate = dto.WillingToRelocate;
            resume.Email = dto.Email;
            resume.UpdatedAt = DateTime.UtcNow;
            resume.UpdatedBy = dto.UpdatedBy;

            // Update ExperienceDetail
            if (dto.ExperienceDetail != null)
            {
                if (resume.ExperienceDetail == null)
                {
                    resume.ExperienceDetail = new ExperienceDetail();
                }

                resume.ExperienceDetail.Designation =
                    dto.ExperienceDetail?.Designation ?? resume.ExperienceDetail.Designation;
                resume.ExperienceDetail.CurrentCompany =
                    dto.ExperienceDetail?.CurrentCompany ?? resume.ExperienceDetail.CurrentCompany;
                resume.ExperienceDetail.YearsOfExperience =
                    dto.ExperienceDetail?.YearsOfExperience
                    ?? resume.ExperienceDetail.YearsOfExperience;
                resume.ExperienceDetail.NoticePeriod =
                    dto.ExperienceDetail?.NoticePeriod ?? resume.ExperienceDetail.NoticePeriod;
                resume.ExperienceDetail.CurrentCTC =
                    dto.ExperienceDetail?.CurrentCTC ?? resume.ExperienceDetail.CurrentCTC;
                resume.ExperienceDetail.ExpectedCTC =
                    dto.ExperienceDetail?.ExpectedCTC ?? resume.ExperienceDetail.ExpectedCTC;
            }

            // Update StatusUpdates
            if (dto.StatusUpdates != null && dto.StatusUpdates.Any())
            {
                //_context.StatusUpdates.RemoveRange(resume.StatusUpdates);
                

                foreach (var statusDto in dto.StatusUpdates)
                {
                    resume.StatusUpdates.Add(
                        new StatusUpdate
                        {
                            ResumeId = resume.ResumeId,
                            ApplicationStatus = statusDto.ApplicationStatus,
                            JobRoleReferredTo = statusDto.JobRoleReferredTo,
                            CompanyReferredTo = statusDto.CompanyReferredTo,
                            LocationOffered = statusDto.LocationOffered,
                            OfferLetterStatus = statusDto.OfferLetterStatus,
                            SelectedJobPortal = statusDto.SelectedJobPortal,
                            InterviewDate = statusDto.InterviewDate,
                            DOJDate = statusDto.DOJDate,
                            Notes = statusDto.Notes,
                            CreatedAt = DateTime.UtcNow,
                            CreatedBy = statusDto.CreatedBy,
                            UpdatedAt = DateTime.UtcNow,
                            UpdatedBy = statusDto.UpdatedBy,
                        }
                    );
                }
            }

            try
            {
                await _context.SaveChangesAsync();
                return Ok(resume);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal error: {ex.Message}");
            }

            // await _context.SaveChangesAsync();
            // return NoContent();
        }*/
[HttpPut("update")]
public async Task<IActionResult> UpdateResume([FromBody] ResumeUpdateDto dto)
{
    if (!ModelState.IsValid)
    {
        var errors = ModelState
            .Values.SelectMany(v => v.Errors)
            .Select(e => e.ErrorMessage);
        return BadRequest(errors);
    }

    var resume = await _context
        .ResumeDetails
        .Include(r => r.ExperienceDetail)
        .Include(r => r.StatusUpdates)
        .FirstOrDefaultAsync(r => r.ResumeId == dto.ResumeId);

    if (resume == null)
        return NotFound();

    // 1) Update ResumeDetail
    resume.ContactNumber      = dto.ContactNumber;
    resume.CandidateName      = dto.CandidateName;
    resume.Qualification      = dto.Qualification;
    resume.Passout            = dto.Passout;
    resume.ExperienceType     = dto.ExperienceType;
    resume.Skills             = dto.Skills;
    resume.LocationPreference = dto.LocationPreference;
    resume.WillingToRelocate  = dto.WillingToRelocate;
    resume.Email              = dto.Email;
    resume.UpdatedAt          = DateTime.UtcNow;
    resume.UpdatedBy          = dto.UpdatedBy;

    // 2) Update or add ExperienceDetail
    if (dto.ExperienceDetail != null)
    {
        if (resume.ExperienceDetail == null)
            resume.ExperienceDetail = new ExperienceDetail();

        resume.ExperienceDetail.Designation       = dto.ExperienceDetail.Designation      ?? resume.ExperienceDetail.Designation;
        resume.ExperienceDetail.CurrentCompany    = dto.ExperienceDetail.CurrentCompany   ?? resume.ExperienceDetail.CurrentCompany;
        resume.ExperienceDetail.YearsOfExperience = dto.ExperienceDetail.YearsOfExperience ?? resume.ExperienceDetail.YearsOfExperience;
        resume.ExperienceDetail.NoticePeriod      = dto.ExperienceDetail.NoticePeriod     ?? resume.ExperienceDetail.NoticePeriod;
        resume.ExperienceDetail.CurrentCTC        = dto.ExperienceDetail.CurrentCTC       ?? resume.ExperienceDetail.CurrentCTC;
        resume.ExperienceDetail.ExpectedCTC       = dto.ExperienceDetail.ExpectedCTC      ?? resume.ExperienceDetail.ExpectedCTC;
    }

    // 3) Update only the specific StatusUpdates sent by the client
    if (dto.StatusUpdates != null && dto.StatusUpdates.Any())
    {
        foreach (var statusDto in dto.StatusUpdates)
        {
            // Try to find an existing entity by its PK
            var existing = resume.StatusUpdates
                .FirstOrDefault(s => s.StatusId == statusDto.StatusId);

            if (existing != null)
            {
                // Update in place
                existing.ApplicationStatus   = statusDto.ApplicationStatus;
                existing.JobRoleReferredTo   = statusDto.JobRoleReferredTo;
                existing.CompanyReferredTo   = statusDto.CompanyReferredTo;
                existing.LocationOffered     = statusDto.LocationOffered;
                existing.OfferLetterStatus   = statusDto.OfferLetterStatus;
                existing.SelectedJobPortal   = statusDto.SelectedJobPortal;
                existing.InterviewDate       = statusDto.InterviewDate;
                existing.DOJDate             = statusDto.DOJDate;
                existing.Notes               = statusDto.Notes;
                existing.UpdatedAt           = DateTime.UtcNow;
                existing.UpdatedBy           = statusDto.UpdatedBy;
            }
            else
            {
                // Add new record
                resume.StatusUpdates.Add(new StatusUpdate
                {
                    ResumeId           = resume.ResumeId,
                    ApplicationStatus  = statusDto.ApplicationStatus,
                    JobRoleReferredTo  = statusDto.JobRoleReferredTo,
                    CompanyReferredTo  = statusDto.CompanyReferredTo,
                    LocationOffered    = statusDto.LocationOffered,
                    OfferLetterStatus  = statusDto.OfferLetterStatus,
                    SelectedJobPortal  = statusDto.SelectedJobPortal,
                    InterviewDate      = statusDto.InterviewDate,
                    DOJDate            = statusDto.DOJDate,
                    Notes              = statusDto.Notes,
                    CreatedAt          = DateTime.UtcNow,
                    CreatedBy          = statusDto.CreatedBy,
                    UpdatedAt          = DateTime.UtcNow,
                    UpdatedBy          = statusDto.UpdatedBy,
                });
            }
        }
    }

    try
    {
        await _context.SaveChangesAsync();
        return Ok(resume);
    }
    catch (Exception ex)
    {
        return StatusCode(500, $"Internal error: {ex.Message}");
    }
}
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            //var resumes = await _context.ResumeDetails.ToListAsync();
            //return Ok(resumes);

            var resumes = await _context
                .ResumeDetails.Include(r => r.StatusUpdates)
                .Include(r => r.ExperienceDetail)
                .ToListAsync();

            return Ok(resumes);
        }

        [HttpGet("check-contact")]
        public async Task<IActionResult> CheckContact([FromQuery] string contactNumber)
        {
            if (string.IsNullOrWhiteSpace(contactNumber))
                return BadRequest("Contact number is required.");

            var resumes = await _context
                .ResumeDetails.AsNoTracking()
                .Include(r => r.ExperienceDetail)
                .Include(r => r.StatusUpdates)
                .Where(r => r.ContactNumber == contactNumber)
                .ToListAsync();

            if (resumes == null || resumes.Count == 0)
                return Ok(new { exists = false });

            var recordData = resumes.Select(r => new
            {
                ResumeId = r.ResumeId,
                CandidateName = r.CandidateName,
                ContactNumber = r.ContactNumber,
                Email = r.Email,
                Qualification = r.Qualification,
                Passout = r.Passout,
                ExperienceType = r.ExperienceType,
                Skills = r.Skills,
                LocationPreference = r.LocationPreference,
                WillingToRelocate = r.WillingToRelocate,
                CreatedAt = r.CreatedAt,
                CreatedBy = r.CreatedBy,

                ExperienceDetail = r.ExperienceDetail != null
                    ? new
                    {
                        r.ExperienceDetail.YearsOfExperience,
                        r.ExperienceDetail.Designation,
                        r.ExperienceDetail.CurrentCompany,
                        r.ExperienceDetail.NoticePeriod,
                        r.ExperienceDetail.CurrentCTC,
                        r.ExperienceDetail.ExpectedCTC,
                    }
                    : null,

                StatusUpdates = r
                    .StatusUpdates.Select(s => new
                    {
                        s.ApplicationStatus,
                        s.JobRoleReferredTo,
                        s.CompanyReferredTo,
                        s.LocationOffered,
                        s.OfferLetterStatus,
                        s.SelectedJobPortal,
                        s.InterviewDate,
                        s.DOJDate,
                        s.Notes,
                        s.CreatedAt,
                        s.CreatedBy,
                    })
                    .ToList(),
            });

            return Ok(new { exists = true, records = recordData });
        }

        /* [HttpGet("check-contact")]
           public async Task<IActionResult> CheckContact(string contactNumber)
           {
               //var exists = _context.ResumeDetails.Any(p => p.ContactNumber == number);
               //return Ok(new { exists });
               var resume = await _context.ResumeDetails
                   .Include(r => r.ExperienceDetail)
                   .Include(r => r.StatusUpdates)
                  // .FirstOrDefaultAsync(r => r.ContactNumber == contactNumber);
                  .Where(r => r.ContactNumber == contactNumber)
           .ToListAsync();

               if (resume == null || resume.Count == 0)
                   return Ok(new { exists = false });

               // Wrap each resume with its related data
               var recordData = resume.Select(r => new
               {
                   resumeDetail = r,
                   experienceDetail = r.ExperienceDetail,
                   statusUpdate = r.StatusUpdates // or handle multiple if needed
               }).ToList();

               //if (resume == null)
               // return NotFound();

               // return Ok(resume); // returns full joined data
               return Ok(new
               {
                   exists = true,
                   records = recordData
               });


           }*/

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var resume = await _context.ResumeDetails.FindAsync(id);
            if (resume == null)
                return NotFound();
            return Ok(resume);
        }

        [HttpGet("by-email")]
        public async Task<IActionResult> GetByEmail(string email)
        {
            var resumes = await _context
                .ResumeDetails.Include(r => r.ExperienceDetail)
                .Include(r => r.StatusUpdates)
                .Where(r => r.CreatedBy == email)
                .ToListAsync();

            if (resumes == null || resumes.Count == 0)
                return NotFound();

            return Ok(new { exists = true, records = resumes });
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] ResumeDetail model)
        {
            var userEmail = User.FindFirstValue(ClaimTypes.Email) ?? "unknown";

            model.CreatedAt = DateTime.UtcNow;
            model.UpdatedAt = DateTime.UtcNow;
            model.CreatedBy = userEmail;
            model.UpdatedBy = userEmail;

            _context.ResumeDetails.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }
    }
}
