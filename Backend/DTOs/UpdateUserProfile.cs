namespace Backend.DTOs
{
    public class UpdateUserProfileDto
    {
        public string? NewUsername { get; set; }
        public string? CurrentPassword { get; set; }
        public string? NewPassword { get; set; }
    }
}
