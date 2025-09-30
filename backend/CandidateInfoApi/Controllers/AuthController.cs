using Microsoft.AspNetCore.Mvc;
using CandidateInfoApi.Models;
using System.Linq;
using BCrypt.Net;
using Microsoft.EntityFrameworkCore.Update.Internal;

namespace CandidateInfoApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        public AuthController(ApplicationDbContext db)
        {
            _db = db;
        }

        public class LoginRequest
        {
            public required string Email { get; set; }
            public required string Password { get; set; }
        }

        public class AddLoginRequest
        {
            public required string Email { get; set; }
            public required string Password { get; set; }
            public bool IsAdmin { get; set; } = false;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            var email = request.Email.Trim().ToLower();
            Console.WriteLine($"Login attempt for email: {email}");
            var user = _db.LoginDetails.FirstOrDefault(u => u.Email.ToLower() == email);
            Console.WriteLine("User found from DB: " + user);
            if (user != null && BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            {
                return Ok(new { success = true, message = "Login successful", isAdmin = user.IsAdmin });
            }


            return Unauthorized(new { success = false, message = "Invalid credentials" });
        }

        [HttpPost("add-login")]
        public IActionResult AddLogin([FromBody] AddLoginRequest request, [FromHeader(Name = "X-Admin-Email")] string adminEmail)
        {
            // Only admin can add new users
            var admin = _db.LoginDetails.FirstOrDefault(u => u.Email == adminEmail && u.IsAdmin);
            if (admin == null)
                return Unauthorized(new { success = false, message = "Only admin can add login details." });
            if (_db.LoginDetails.Any(u => u.Email == request.Email))
                return BadRequest(new { success = false, message = "Email already exists." });
            var hash = BCrypt.Net.BCrypt.HashPassword(request.Password);
            var login = new LoginDetail { Email = request.Email, PasswordHash = hash, IsAdmin = request.IsAdmin };
            _db.LoginDetails.Add(login);
            _db.SaveChanges();
            return Ok(new { success = true, message = "Login detail added." });
        }

        // Get all user emails for admin filtering
        [HttpGet("all-users")]
        public IActionResult GetAllUserEmails()
        {
            var emails = _db.LoginDetails.Select(u => u.Email).ToList();
            return Ok(emails);
        }

        [HttpDelete("delete-user")]
        public IActionResult DeleteUser([FromQuery] string email, [FromHeader(Name = "X-Admin-Email")] string adminEmail)
        {
            // Only admin can delete users
            var admin = _db.LoginDetails.FirstOrDefault(u => u.Email == adminEmail && u.IsAdmin);
            if (admin == null)
                return Unauthorized(new { success = false, message = "Only admin can delete users." });

            var user = _db.LoginDetails.FirstOrDefault(u => u.Email == email);
            if (user == null)
                return NotFound(new { success = false, message = "User not found." });

            _db.LoginDetails.Remove(user);
            _db.SaveChanges();
            return Ok(new { success = true, message = "User deleted." });
        }

        /* [HttpPut("update-password")]
         public IActionResult UpdatePassword([FromBody] UpdatePasswordRequest request, [FromHeader(Name = "X-Admin-Email")] string adminEmail)
         {
             // Only admin can update passwords
             var admin = _db.LoginDetails.FirstOrDefault(u => u.Email == adminEmail && u.IsAdmin);
             if (admin == null)
                 return Unauthorized(new { success = false, message = "Only admin can update passwords." });

             var user = _db.LoginDetails.FirstOrDefault(u => u.Email == request.Email);
             if (user == null)
                 return NotFound(new { success = false, message = "User not found." });

             user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
             _db.SaveChanges();
             return Ok(new { success = true, message = "Password updated." });
         }*/
        [HttpPut("update-user")]
        public IActionResult UpdateUser([FromQuery] string email, [FromHeader(Name = "X-Admin-Email")] string adminEmail)
        {
            // Only admin can update users
            var admin = _db.LoginDetails.FirstOrDefault(u => u.Email == adminEmail && u.IsAdmin);
            if (admin == null)
                return Unauthorized(new { success = false, message = "Only admin can update users." });

            var user = _db.LoginDetails.FirstOrDefault(u => u.Email == email);
            if (user == null)
                return NotFound(new { success = false, message = "User not found." });

            // Update user details as needed
            _db.SaveChanges();
            return Ok(new { success = true, message = "User updated." });
        }
}
