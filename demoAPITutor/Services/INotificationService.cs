using demoAPITutor.DTOs.Response;
using demoAPITutor.Models;

namespace demoAPITutor.Services
{
    public interface INotificationService
    {
        Task<Notification> createNotification(int userId, string title, string content);
        Task<List<NotificationResponse>> getNotificationByUser(int userId);
    }
}
