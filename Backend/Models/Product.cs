using System.Text.Json.Serialization;

namespace Backend.Models
{
    public class Product
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public decimal Price { get; set; }
        public int Stock { get; set; }
        public string? ImageUrl { get; set; }

        public int? CategoryId { get; set; }
        [JsonIgnore]
        public Category? Category { get; set; }

        public List<OrderItem> OrderItems { get; set; } = new();
        public int SellerId { get; set; }
    }
}
