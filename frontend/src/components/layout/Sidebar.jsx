import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import {
  Home, Briefcase, PlusCircle, Users, User, Search,
  FileText, CheckSquare, Star, BarChart3, Settings, ChevronLeft, ChevronRight,
  X, Bell
} from 'lucide-react';
import { notificationAPI } from '../../api/services';

const clientLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/projects', label: 'My Projects', icon: Briefcase },
  { to: '/projects/new', label: 'Post a Project', icon: PlusCircle },
  { to: '/freelancers', label: 'Find Freelancers', icon: Users },
  { to: '/profile', label: 'Profile', icon: User },
];

const freelancerLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/browse', label: 'Browse Projects', icon: Search },
  { to: '/my-bids', label: 'My Bids', icon: FileText },
  { to: '/my-work', label: 'Active Work', icon: CheckSquare },
  { to: '/profile', label: 'My Profile', icon: User },
];

const adminLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/projects', label: 'Projects', icon: Briefcase },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const links = user?.role === 'admin' ? adminLinks : user?.role === 'client' ? clientLinks : freelancerLinks;

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const { data } = await notificationAPI.getUnreadCount();
        setUnreadCount(data.data.unread_count || 0);
      } catch {}
    };
    if (user) { fetchUnread(); const iv = setInterval(fetchUnread, 30000); return () => clearInterval(iv); }
  }, [user, location.pathname]);

  const roleColors = { client: 'info', freelancer: 'success', admin: 'warning' };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={onClose} />}

      <aside className={`fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-surface-200/60 bg-white transition-all duration-300 lg:relative lg:z-auto ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      } ${collapsed ? 'w-20' : 'w-64'}`}>
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-surface-100 px-4">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-accent-500">
                <Briefcase className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold gradient-text">FreelanceFlow</span>
            </div>
          )}
          {collapsed && (
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-accent-500">
              <Briefcase className="h-5 w-5 text-white" />
            </div>
          )}
          <button onClick={onClose} className="rounded-lg p-1.5 text-surface-400 hover:bg-surface-100 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 min-h-[44px] ${
                    isActive ? 'bg-brand-600 text-white shadow-md' : 'text-surface-600 hover:bg-brand-50 hover:text-brand-700'
                  }`
                }
              >
                <link.icon className="h-5 w-5 flex-shrink-0" />
                {!collapsed && <span className="flex-1">{link.label}</span>}
              </NavLink>
            ))}
          </div>

          {/* Bottom section */}
          <div className="mt-4 border-t border-surface-100 pt-4 space-y-1">
            <NavLink to="/notifications" onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 min-h-[44px] ${
                  isActive ? 'bg-brand-600 text-white shadow-md' : 'text-surface-600 hover:bg-brand-50 hover:text-brand-700'
                }`}>
              <div className="relative">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white animate-pulse-soft">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </div>
              {!collapsed && <span>Notifications</span>}
            </NavLink>
            <NavLink to="/settings" onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 min-h-[44px] ${
                  isActive ? 'bg-brand-600 text-white shadow-md' : 'text-surface-600 hover:bg-brand-50 hover:text-brand-700'
                }`}>
              <Settings className="h-5 w-5" />
              {!collapsed && <span>Settings</span>}
            </NavLink>
          </div>
        </nav>

        {/* User info at bottom */}
        <div className="border-t border-surface-100 p-4">
          <div className="flex items-center gap-3">
            <Avatar src={user?.avatar_url} name={user?.full_name || ''} size="sm" />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-surface-800">{user?.full_name}</p>
                <Badge variant={roleColors[user?.role]}>{user?.role}</Badge>
              </div>
            )}
          </div>
        </div>

        {/* Collapse toggle (desktop only) */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden border-t border-surface-100 p-3 text-surface-400 transition-colors hover:bg-surface-50 hover:text-surface-600 lg:block"
        >
          {collapsed ? <ChevronRight className="mx-auto h-5 w-5" /> : <ChevronLeft className="mx-auto h-5 w-5" />}
        </button>
      </aside>
    </>
  );
}
