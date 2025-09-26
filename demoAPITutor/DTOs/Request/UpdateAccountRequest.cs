using demoAPITutor.Enums;

namespace demoAPITutor.DTOs.Request
{
    public class UpdateAccountRequest
    {
        public int accountId { get; set; }
        public string? fullName { get; set; }
        public string? email { get; set; }
        public UserRole role { get; set; }
    }
}
