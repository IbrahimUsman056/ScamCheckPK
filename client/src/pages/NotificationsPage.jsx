import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/notification.service';

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: getNotifications,
  });

  const handleMarkRead = async (id) => {
    await markNotificationRead(id);
    await queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead();
    await queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const notifications = data?.data.notifications || [];
  const hasUnread = notifications.some((n) => !n.isRead);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {hasUnread && (
          <button onClick={handleMarkAllRead} className="text-sm text-brand hover:underline">
            Mark all as read
          </button>
        )}
      </div>

      {isLoading && <p className="text-slate-500">Loading...</p>}

      {notifications.length === 0 && <p className="text-slate-500">No notifications yet.</p>}

      <div className="space-y-2">
        {notifications.map((n) => (
          <div
            key={n._id}
            className={`rounded-lg border px-4 py-3 ${n.isRead ? 'bg-white' : 'bg-brand/5 border-brand/20'}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                <p className="text-xs text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              {!n.isRead && (
                <button
                  onClick={() => handleMarkRead(n._id)}
                  className="text-xs text-brand hover:underline shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}