import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationAPI } from '../../api/services';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import { Menu, Search, Bell, LogOut, User, Settings, ChevronDown, Check } from 'lucide-react';

export default function Topbar({ title, onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const notifRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const [nRes, cRes] = await Promise.all([
          notificationAPI.getAll({ limit: 5 }),
          notificationAPI.getUnreadCount(),
        ]);
        setNotifications(nRes.data.data.notifications);
        setUnreadCount(cRes.data.data.unread_count);
      } catch {}
    };
    fetchNotifs();
    const iv = setInterval(fetchNotifs, 30000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    const handle = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  const markRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch {}
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (user?.role === 'freelancer') navigate(`/browse?search=${searchQuery}`);
      else navigate(`/projects?search=${searchQuery}`);
      setSearchQuery('');
    }
  };

  const timeAgo = (date) => {
    const mins = Math.floor((Date.now() - new Date(date)) / 60000);
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
    return `${Math.floor(mins / 1440)}d ago`;
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-surface-200/60 bg-white/80 px-4 backdrop-blur-lg lg:px-6">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="rounded-lg p-2 text-surface-500 hover:bg-surface-100 lg:hidden">
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold text-surface-900">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <form onSubmit={handleSearch} className="hidden md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
            <input
              type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..." className="w-56 rounded-xl border border-surface-200 bg-surface-50 py-2 pl-10 pr-4 text-sm text-surface-700 placeholder-surface-400 transition-all focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/10 focus:w-72"
            />
          </div>
        </form>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button onClick={() => setShowNotifications(!showNotifications)} className="relative rounded-xl p-2.5 text-surface-500 transition-colors hover:bg-surface-100">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white animate-pulse-soft">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-xl animate-scale-in">
              <div className="flex items-center justify-between border-b border-surface-100 p-4">
                <h3 className="text-sm font-bold text-surface-800">Notifications</h3>
                {unreadCount > 0 && <button onClick={() => { notificationAPI.markAllRead(); setNotifications(prev => prev.map(n => ({ ...n, is_read: true }))); setUnreadCount(0); }} className="text-xs font-medium text-brand-600 hover:text-brand-700">Mark all read</button>}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="p-6 text-center text-sm text-surface-400">No notifications yet</p>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} onClick={() => !n.is_read && markRead(n.id)}
                      className={`flex cursor-pointer gap-3 border-b border-surface-50 p-4 transition-colors hover:bg-surface-50 ${!n.is_read ? 'bg-brand-50/50' : ''}`}>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${!n.is_read ? 'font-semibold text-surface-900' : 'text-surface-600'}`}>{n.title}</p>
                        <p className="mt-0.5 truncate text-xs text-surface-400">{n.message}</p>
                        <p className="mt-1 text-xs text-surface-400">{timeAgo(n.created_at)}</p>
                      </div>
                      {!n.is_read && <div className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-brand-500" />}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User dropdown */}
        <div className="relative" ref={userRef}>
          <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-surface-100">
            <Avatar src={user?.avatar_url} name={user?.full_name || ''} size="sm" />
            <ChevronDown className="hidden h-4 w-4 text-surface-400 md:block" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-xl animate-scale-in">
              <div className="border-b border-surface-100 p-4">
                <p className="text-sm font-semibold text-surface-800">{user?.full_name}</p>
                <p className="text-xs text-surface-400">{user?.email}</p>
              </div>
              <div className="p-2">
                <button onClick={() => { navigate('/profile'); setShowUserMenu(false); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-surface-600 hover:bg-surface-100">
                  <User className="h-4 w-4" /> Profile
                </button>
                <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
