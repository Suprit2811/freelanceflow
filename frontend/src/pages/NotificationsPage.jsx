import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { notificationAPI } from '../api/services';
import toast from 'react-hot-toast';
import { Bell, DollarSign, CheckCircle, XCircle, RefreshCw, Trophy, Star, Trash2, CheckCheck } from 'lucide-react';

const TYPE_CONFIG = {
  bid_received: { icon: DollarSign, bg: 'bg-blue-100', color: 'text-blue-600' },
  bid_accepted: { icon: CheckCircle, bg: 'bg-emerald-100', color: 'text-emerald-600' },
  bid_rejected: { icon: XCircle, bg: 'bg-red-100', color: 'text-red-600' },
  task_updated: { icon: RefreshCw, bg: 'bg-amber-100', color: 'text-amber-600' },
  project_completed: { icon: Trophy, bg: 'bg-emerald-100', color: 'text-emerald-600' },
  new_review: { icon: Star, bg: 'bg-violet-100', color: 'text-violet-600' },
};

function timeAgo(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function groupByDate(notifications) {
  const groups = { today: [], yesterday: [], thisWeek: [], earlier: [] };
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 86400000);
  const weekAgo = new Date(today.getTime() - 7 * 86400000);

  notifications.forEach(n => {
    const d = new Date(n.created_at);
    if (d >= today) groups.today.push(n);
    else if (d >= yesterday) groups.yesterday.push(n);
    else if (d >= weekAgo) groups.thisWeek.push(n);
    else groups.earlier.push(n);
  });
  return groups;
}

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await notificationAPI.getAll({ limit: 50 });
      setNotifications(data.data.notifications || []);
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const handleClick = async (n) => {
    if (!n.is_read) {
      try {
        await notificationAPI.markRead(n.id);
        setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, is_read: true } : x));
      } catch {}
    }
    if (n.reference_id) navigate(`/projects/${n.reference_id}`);
  };

  const markAllRead = async () => {
    try { await notificationAPI.markAllRead(); setNotifications(prev => prev.map(n => ({ ...n, is_read: true }))); toast.success('All marked as read'); } catch {}
  };

  const clearAll = async () => {
    try { await notificationAPI.deleteAll(); setNotifications([]); toast.success('All notifications cleared'); } catch { toast.error('Failed to clear'); }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;
  const groups = groupByDate(notifications);
  const groupLabels = [
    { key: 'today', label: 'Today' }, { key: 'yesterday', label: 'Yesterday' },
    { key: 'thisWeek', label: 'This Week' }, { key: 'earlier', label: 'Earlier' },
  ];

  if (loading) return <DashboardLayout title="Notifications"><div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div></DashboardLayout>;

  return (
    <DashboardLayout title="Notifications">
      <div className="mx-auto max-w-3xl animate-fade-in">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-surface-900">Notifications</h1>
            {unreadCount > 0 && <p className="text-sm text-surface-500">{unreadCount} unread</p>}
          </div>
          <div className="flex gap-2">
            {unreadCount > 0 && <Button variant="secondary" size="sm" icon={CheckCheck} onClick={markAllRead}>Mark All Read</Button>}
            {notifications.length > 0 && <Button variant="ghost" size="sm" icon={Trash2} onClick={clearAll}>Clear All</Button>}
          </div>
        </div>

        {notifications.length === 0 ? (
          <EmptyState icon={Bell} title="You're all caught up!" description="No notifications to show. We'll notify you when something happens." />
        ) : (
          <div className="space-y-6">
            {groupLabels.map(g => {
              const items = groups[g.key];
              if (items.length === 0) return null;
              return (
                <div key={g.key}>
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-surface-400">{g.label}</h3>
                  <div className="space-y-2">
                    {items.map(n => {
                      const config = TYPE_CONFIG[n.type] || TYPE_CONFIG.task_updated;
                      const Icon = config.icon;
                      return (
                        <div key={n.id} onClick={() => handleClick(n)}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all hover:shadow-sm ${n.is_read ? 'border-surface-100 bg-white' : 'border-brand-100 bg-brand-50/30'}`}>
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.bg}`}>
                            <Icon className={`h-5 w-5 ${config.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className={`text-sm ${n.is_read ? 'text-surface-700' : 'font-semibold text-surface-900'}`}>{n.title}</p>
                              <span className="shrink-0 text-xs text-surface-400">{timeAgo(n.created_at)}</span>
                            </div>
                            <p className="text-xs text-surface-500 mt-0.5">{n.message}</p>
                          </div>
                          {!n.is_read && <div className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
