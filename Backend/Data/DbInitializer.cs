using Microsoft.AspNetCore.Mvc;

namespace Backend.Data
{
    public class DbInitializer : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
