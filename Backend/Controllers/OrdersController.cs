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
    public class OrdersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrdersController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "User,Seller,Admin,SuperAdmin")]
        public async Task<IActionResult> GetOrderById(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Include(o => o.User)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound();

            var dto = MapToDto(order);
            return Ok(dto);
        }

        [HttpPost]
        [Authorize(Roles = "User,Seller,Admin,SuperAdmin")]
        public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto)
        {
            if (dto == null || dto.OrderItems == null || dto.OrderItems.Count == 0)
                return BadRequest("Order must contain at least one item.");

            var order = new Order
            {
                UserId = dto.UserId,
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            foreach (var itemDto in dto.OrderItems)
            {
                var product = await _context.Products.FindAsync(itemDto.ProductId);
                if (product == null)
                    return BadRequest($"Product with ID {itemDto.ProductId} not found.");

                decimal price = itemDto.UnitPrice ?? product.Price;

                order.OrderItems.Add(new OrderItem
                {
                    ProductId = product.Id,
                    Quantity = itemDto.Quantity,
                    UnitPrice = price
                });
            }

            order.TotalPrice = order.OrderItems.Sum(i => i.UnitPrice * i.Quantity);
            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            var result = MapToDto(order);
            return CreatedAtAction(nameof(GetOrderById), new { id = order.Id }, result);
        }

        [HttpGet("my")]
        [Authorize(Roles = "User,Seller,Admin,SuperAdmin")]
        public async Task<IActionResult> GetMyOrders()
        {
            var username = User.Identity?.Name;
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
            if (user == null) return Unauthorized();

            var orders = await _context.Orders
                .Where(o => o.UserId == user.Id)
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .ToListAsync();

            var dtos = orders.Select(MapToDto);
            return Ok(dtos);
        }

        [HttpGet("seller")]
        [Authorize(Roles = "Seller")]
        public async Task<IActionResult> GetSellerOrders()
        {
            var username = User.Identity?.Name;
            var seller = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
            if (seller == null) return Unauthorized();

            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Include(o => o.User)
                .Where(o => o.OrderItems.Any(oi => oi.Product.SellerId == seller.Id))
                .ToListAsync();

            var dtos = orders.Select(MapToDto);
            return Ok(dtos);
        }

        [HttpPost("update/{orderId}")]
        [Authorize(Roles = "Seller")]
        public async Task<IActionResult> UpdateOrder(int orderId, [FromBody] string status)
        {
            var username = User.Identity?.Name;
            var seller = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
            if (seller == null) return Unauthorized();

            var order = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.Id == orderId && o.OrderItems.Any(oi => oi.Product.SellerId == seller.Id));

            if (order == null) return NotFound("Order not found or not your products");

            if (status != "Confirmed" && status != "Rejected")
                return BadRequest("Invalid status");

            order.Status = status;
            await _context.SaveChangesAsync();

            var dto = MapToDto(order);
            return Ok(dto);
        }

        [HttpGet("all")]
        [Authorize(Roles = "User,Seller,Admin,SuperAdmin")]
        public async Task<IActionResult> GetAllOrders()
        {
            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(i => i.Product)
                .Include(o => o.User)
                .OrderByDescending(o => o.CreatedAt)
                .ToListAsync();

            var dtos = orders.Select(MapToDto);
            return Ok(dtos);
        }

        private OrderDto MapToDto(Order order)
        {
            return new OrderDto
            {
                Id = order.Id,
                UserId = order.UserId,
                UserName = order.User?.Username ?? "Unknown",
                Status = order.Status,
                CreatedAt = order.CreatedAt,
                TotalPrice = order.TotalPrice,
                Items = order.OrderItems.Select(i => new OrderItemDto
                {
                    ProductId = i.ProductId,
                    ProductName = i.Product?.Name ?? "Unknown",
                    UnitPrice = i.UnitPrice,
                    Quantity = i.Quantity
                }).ToList()
            };
        }
    }
}
