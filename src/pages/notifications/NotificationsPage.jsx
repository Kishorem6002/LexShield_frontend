import React, { useEffect, useState } from 'react';
import useNotificationStore from '../../store/notificationStore';
import Button from '../../components/common/Button';
import { EmptyState, Loader } from '../../components/common/Loader';
import { HiBell } from 'react-icons/hi';

function NotificationsPage() {
  const { notifications, fetch, markAllRead, unreadCount } = useNotificationStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const p = fetch();
    if (p && typeof p.finally === 'function') {
      p.finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [fetch]);

  return (
    <div className="page-wrapper space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title">NOTIFICATIONS</h2>
        {unreadCount > 0 && (
          <Button variant="secondary" onClick={markAllRead}>Mark All Read</Button>
        )}
      </div>

      {loading ? <Loader /> : notifications.length === 0
        ? <EmptyState title="All Caught Up" description="No notifications yet." icon="🔔" />
        : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <div key={n.id}
                className={`card flex items-start gap-3 ${!n.is_read ? 'border-l-4 border-l-primary' : ''}`}>
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-palePurple
                                flex items-center justify-center shrink-0 mt-0.5">
                  <HiBell className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-fluid-sm text-graphite break-words">{n.verb}</p>
                  <p className="text-fluid-xs text-gray-400 mt-0.5">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>
                {!n.is_read && <span className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />}
              </div>
            ))}
          </div>
        )
      }
    </div>
  );
}

export default NotificationsPage;
