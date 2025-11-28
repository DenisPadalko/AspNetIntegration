using Backend.Data;
using Backend.DTOs;
using Backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UsersController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("{id}")]
        [Authorize]
        public async Task<ActionResult<User>> GetUser(int id)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var role = User.FindFirstValue(ClaimTypes.Role);

            if (role != "Admin" && userId != id)
                return Forbid();

            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();
            return Ok(user);
        }

        [HttpPost]
        [Authorize(Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<User>> CreateUser(User user)
        {
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetUser), new { id = user.Id }, user);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> UpdateUser(int id, User user)
        {
            if (id != user.Id) return BadRequest();
            _context.Entry(user).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();
            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<User>>> GetUsers()
        {
            return await _context.Users
                .Include(u => u.Orders)
                .ToListAsync();
        }

        [HttpGet("users")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> GetAll()
        {
            var users = await _context.Users
                .Select(u => new { u.Id, u.Username, u.Email, u.CreatedAt })
                .ToListAsync();

            return Ok(users);
        }

        [HttpPost("{id}/role")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> ChangeUserRole(int id, [FromBody] string newRole)
        {
            var currentUserRole = User.FindFirstValue(ClaimTypes.Role);

            if (currentUserRole == "Admin" && newRole == "Admin")
                return Forbid();
            if (currentUserRole != "SuperAdmin" && newRole == "SuperAdmin")
                return Forbid();

            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();

            user.Role = newRole;
            await _context.SaveChangesAsync();

            return Ok(new { message = $"User {user.Email} role changed to {newRole}" });
        }

        [HttpPost("make-user/{userId}")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> MakeUser(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound();

            user.Role = "User";
            await _context.SaveChangesAsync();

            return Ok($"User {user.Username} is now a User");
        }

        [HttpPost("make-seller/{userId}")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> MakeSeller(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound();

            user.Role = "Seller";
            await _context.SaveChangesAsync();

            return Ok($"User {user.Username} is now a Seller");
        }

        [HttpPost("make-admin/{userId}")]
        [Authorize(Roles = "SuperAdmin")]
        public async Task<IActionResult> MakeAdmin(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound();

            user.Role = "Admin";
            await _context.SaveChangesAsync();

            return Ok($"User {user.Username} is now an Admin");
        }

        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> GetMyProfile()
        {
            var username = User.Identity?.Name;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Невідомий користувач.");

            var user = await _context.Users
                .Where(u => u.Username == username)
                .Include(u => u.Orders)
                    .ThenInclude(o => o.OrderItems)
                        .ThenInclude(oi => oi.Product)
                .Select(u => new
                {
                    u.Id,
                    u.Username,
                    u.Role,
                    Orders = u.Orders.Select(o => new
                    {
                        o.Id,
                        o.Status,
                        o.TotalPrice,
                        Items = o.OrderItems.Select(oi => new
                        {
                            oi.ProductId,
                            ProductName = oi.Product!.Name,
                            oi.Quantity,
                            oi.UnitPrice
                        })
                    })
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound("Користувача не знайдено.");

            return Ok(user);
        }

        [HttpPut("update-profile")]
        [Authorize]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateUserProfileDto dto)
        {
            var username = User.Identity?.Name;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Невідомий користувач.");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
            if (user == null)
                return NotFound("Користувача не знайдено.");

            bool needReLogin = false;

            if (!string.IsNullOrWhiteSpace(dto.NewUsername) && dto.NewUsername != user.Username)
            {
                if (await _context.Users.AnyAsync(u => u.Username == dto.NewUsername))
                    return BadRequest("Користувач із таким логіном вже існує.");

                user.Username = dto.NewUsername;
                needReLogin = true;
            }

            if (!string.IsNullOrWhiteSpace(dto.NewPassword))
            {
                if (string.IsNullOrWhiteSpace(dto.CurrentPassword))
                    return BadRequest("Для зміни пароля потрібно вказати поточний пароль.");

                var result = BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.PasswordHash);
                if (!result)
                    return BadRequest("Невірний поточний пароль.");

                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
                needReLogin = true;
            }

            await _context.SaveChangesAsync();

            if (needReLogin)
            {
                return Ok(new { message = "Profile updated, re-login required", reLogin = true });
            }

            return Ok(new { message = "Profile updated successfully", reLogin = false });
        }

    }
}
