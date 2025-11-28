using Backend.Data;
using Backend.DTOs;
using Backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProductsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<IEnumerable<Product>>> GetProducts()
        {
            var products = await _context.Products
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Price,
                    p.Description,
                    p.ImageUrl,
                    p.SellerId
                })
                .ToListAsync();

            return Ok(products);
        }

        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<ActionResult<Product>> GetProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null) return NotFound();
            return product;
        }

        [HttpPost]
        [Authorize(Roles = "Seller")]
        public async Task<IActionResult> AddProduct([FromBody] CreateProductDto dto)
        {
            var username = User.Identity?.Name;
            var seller = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
            if (seller == null) return Unauthorized();

            var product = new Product
            {
                Name = dto.Name,
                Price = dto.Price,
                ImageUrl = dto.ImageUrl,
                Description = dto.Description,
                SellerId = seller.Id,
                CategoryId = dto.CategoryId
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return Ok(product);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Seller")]
        public async Task<IActionResult> EditProduct(int id, [FromBody] CreateProductDto dto)
        {
            var username = User.Identity?.Name;
            var seller = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
            if (seller == null) return Unauthorized();

            var product = await _context.Products.FirstOrDefaultAsync(p => p.Id == id);
            if (product == null) return NotFound("Product not found");
            if (product.SellerId != seller.Id) return BadRequest(new { message = "Not your product" });

            product.Name = dto.Name;
            product.Price = dto.Price;
            product.ImageUrl = dto.ImageUrl;
            product.Description = dto.Description;
            product.CategoryId = dto.CategoryId;

            await _context.SaveChangesAsync();

            return Ok(product);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Seller,Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var username = User.Identity?.Name;
            var seller = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);

            if (seller == null) return Unauthorized(new { message = "Unauthorized" });

            var product = await _context.Products.FirstOrDefaultAsync(p => p.Id == id);

            if (product == null) return NotFound(new { message = "Product does not exist" });

            if (seller.Role == "Seller" && product.SellerId != seller.Id)
            {
                return Unauthorized(new { message = "Not your product" });
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Deleted successfully" });
        }

    }
}
