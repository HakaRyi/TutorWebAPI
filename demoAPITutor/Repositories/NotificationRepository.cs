using demoAPITutor.Data;
using demoAPITutor.Models;
using Microsoft.EntityFrameworkCore;

namespace demoAPITutor.Repositories
{
    public class NotificationRepository : INotificationRepository
    {
        private readonly ApplicationDbContext context;
        public NotificationRepository(ApplicationDbContext context)
        {
            this.context = context;
        }

        public async Task<Notification> createNotification(Notification notification)
        {
            var result = await context.Notifications.AddAsync(notification);
            await context.SaveChangesAsync();
            return result.Entity;
        }

        public async Task<List<Notification>> getNotificationsByUser(int userId)
        {
            return await context.Notifications.Include(x => x.User).Where(x => x.UserId == userId).ToListAsync();
        }
    }
}
