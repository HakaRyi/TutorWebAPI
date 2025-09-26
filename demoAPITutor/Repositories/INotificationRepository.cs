using demoAPITutor.Models;

namespace demoAPITutor.Repositories
{
    public interface INotificationRepository
    {
        Task<Notification> createNotification(Notification notification);
        Task<List<Notification>> getNotificationsByUser(int userId);
    }
}
