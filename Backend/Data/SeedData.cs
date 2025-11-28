using Microsoft.EntityFrameworkCore;
using Backend.Models;
using Backend.Data;
using BCrypt;

namespace Backend.Data
{
    public static class SeedData
    {
        public static void Initialize(AppDbContext context)
        {
            context.Database.EnsureCreated();

            if (!context.Users.Any())
            {
                var superAdmin = new User { Username = "superadmin", Email = "superadmin@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("superpass"), Role = "SuperAdmin" };
                var admin = new User { Username = "admin", Email = "admin@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("adminpass"), Role = "Admin" };

                var sellers = new List<User>
                {
                    new() { Id = 1, Username = "seller1", Email = "seller1@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("1234"), Role = "Seller" },
                    new() { Id = 2, Username = "seller2", Email = "seller2@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("1234"), Role = "Seller" },
                    new() { Id = 3, Username = "seller3", Email = "seller3@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("1234"), Role = "Seller" }
                };

                var users = new List<User>();
                for (int i = 1; i <= 10; i++)
                    users.Add(new User { Username = $"user{i}", Email = $"user{i}@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("pass"), Role = "User" });

                context.Users.AddRange(superAdmin, admin);
                context.Users.AddRange(sellers);
                context.Users.AddRange(users);

                context.SaveChanges();
            }

            if (!context.Categories.Any())
            {
                var categories = new List<Category>
                {
                    new() { Name = "Ноутбуки" },
                    new() { Name = "Смартфони" },
                    new() { Name = "Аксесуари" },
                    new() { Name = "Гаджети" }
                };

                context.Categories.AddRange(categories);
                context.SaveChanges();
            }

            if (!context.Products.Any())
            {
                var laptopCategory = context.Categories.First(c => c.Name == "Ноутбуки");
                var phoneCategory = context.Categories.First(c => c.Name == "Смартфони");
                var accessoryCategory = context.Categories.First(c => c.Name == "Аксесуари");
                var gadgetCategory = context.Categories.First(c => c.Name == "Гаджети");

                var products = new List<Product>
                {
                    new() { Name = "Ноутбук Lenovo IdeaPad 3", Price = 28999, Stock = 15, Category = laptopCategory, SellerId = 1 },
                    new() { Name = "Apple iPhone 14", Price = 39999, Stock = 8, Category = phoneCategory, SellerId = 1 },
                    new() { Name = "Samsung Galaxy S23", Price = 34999, Stock = 10, Category = phoneCategory, SellerId = 1 },
                    new() { Name = "Xiaomi Redmi Note 13", Price = 12999, Stock = 25, Category = phoneCategory, SellerId = 2 },
                    new() { Name = "Навушники Sony WH-1000XM5", Price = 18999, Stock = 12, Category = accessoryCategory, SellerId = 2 },
                    new() { Name = "Мишка Logitech MX Master 3", Price = 3999, Stock = 30, Category = accessoryCategory, SellerId = 2 },
                    new() { Name = "Клавіатура Keychron K6", Price = 4599, Stock = 20, Category = accessoryCategory, SellerId = 2 },
                    new() { Name = "Монітор Samsung Odyssey G5", Price = 15999, Stock = 10, Category = gadgetCategory, SellerId = 3 },
                    new() { Name = "Фітнес-браслет Mi Band 8", Price = 1999, Stock = 50, Category = gadgetCategory, SellerId = 1 },
                    new() { Name = "Планшет iPad Air 5", Price = 28999, Stock = 9, Category = gadgetCategory, SellerId = 3 },
                    new() { Name = "Колонка JBL Charge 5", Price = 7499, Stock = 18, Category = gadgetCategory, SellerId = 3 },
                    new() { Name = "SSD Kingston NV2 1TB", Price = 2299, Stock = 35, Category = accessoryCategory, SellerId = 3 },
                    new() { Name = "Відеокарта RTX 4070 Ti", Price = 48999, Stock = 5, Category = gadgetCategory, SellerId = 3 },
                    new() { Name = "Мережевий кабель UTP Cat6", Price = 149, Stock = 100, Category = accessoryCategory, SellerId = 1 },
                    new() { Name = "Блок живлення Be Quiet! 750W", Price = 4599, Stock = 14, Category = accessoryCategory, SellerId = 2 },
                    new() { Name = "Мікрофон HyperX QuadCast", Price = 5499, Stock = 7, Category = accessoryCategory, SellerId = 1 },
                    new() { Name = "Навушники HyperX Cloud II", Price = 3299, Stock = 22, Category = accessoryCategory, SellerId = 1 },
                    new() { Name = "Крісло Cougar Armor One", Price = 8999, Stock = 4, Category = gadgetCategory, SellerId = 2 },
                    new() { Name = "Карта пам'яті SanDisk 128GB", Price = 799, Stock = 60, Category = accessoryCategory, SellerId = 3 },
                    new() { Name = "Вебкамера Logitech C920", Price = 3999, Stock = 11, Category = accessoryCategory, SellerId = 1 },
                    new() { Name = "Смартгодинник Huawei Watch GT 3", Price = 8999, Stock = 6, Category = gadgetCategory, SellerId = 2 }
                };

                context.Products.AddRange(products);
                context.SaveChanges();
            }
        }

    }

}
