using demoAPITutor.DTOs.Response;
using demoAPITutor.Models;
using demoAPITutor.Repositories;
using Microsoft.AspNetCore.SignalR;

namespace demoAPITutor.Services
{
    public class NotificationService : INotificationService
    {
        private readonly INotificationRepository repo;
        private readonly IHubContext<SignalRHub> hub;
        public NotificationService(INotificationRepository repo, IHubContext<SignalRHub> hub)
        {
            this.repo = repo;
            this.hub = hub;
        }
        public async Task<Notification> createNotification(int userId, string title, string content)
        {
            Notification notification = new Notification();
            notification.Title = title;
            notification.Content = content;
            notification.CreatedAt = DateTime.Now;
            notification.UserId = userId;
            var result = await repo.createNotification(notification);
            NotificationResponse response = new NotificationResponse(notification.Id, notification.Title, notification.Content, notification.CreatedAt);

            if (result != null)
            {
                Console.WriteLine($"Sending notification to group {userId}");
                await hub.Clients.Group(userId.ToString())
                .SendAsync("ReceiveNotification", response);
            }

            return result;
        }

        public async Task<List<NotificationResponse>> getNotificationByUser(int userId)
        {
            var result = await repo.getNotificationsByUser(userId);
            return result.Select(x => new NotificationResponse(
                x.Id,
                x.Title,
                x.Content,
                x.CreatedAt
            )).ToList();
        }
    }
}
