import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Spinner from '../../components/ui/Spinner';
import StarRating from '../../components/ui/StarRating';
import { adminAPI } from '../../api/services';
import { Users, Briefcase, Star, TrendingUp } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = ['#6366f1', '#a855f7', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await adminAPI.getStats();
        setStats(data.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading) return <DashboardLayout title="Admin Dashboard"><div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div></DashboardLayout>;
  if (!stats) return <DashboardLayout title="Admin Dashboard"><p>Failed to load stats</p></DashboardLayout>;

  const statCards = [
    { label: 'Total Users', value: stats.total_users, icon: Users, color: 'from-brand-500 to-brand-600' },
    { label: 'Clients', value: stats.total_clients, icon: Users, color: 'from-blue-500 to-blue-600' },
    { label: 'Freelancers', value: stats.total_freelancers, icon: Users, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Total Projects', value: stats.total_projects, icon: Briefcase, color: 'from-violet-500 to-violet-600' },
    { label: 'Open', value: stats.open_projects, icon: Briefcase, color: 'from-blue-400 to-blue-500' },
    { label: 'In Progress', value: stats.in_progress_projects, icon: TrendingUp, color: 'from-amber-500 to-amber-600' },
    { label: 'Completed', value: stats.completed_projects, icon: Briefcase, color: 'from-emerald-400 to-emerald-500' },
    { label: 'Avg Rating', value: stats.avg_platform_rating?.toFixed(1) || 'N/A', icon: Star, color: 'from-rose-500 to-rose-600' },
  ];

  const projectStatusData = [
    { name: 'Open', value: stats.open_projects, color: '#3b82f6' },
    { name: 'In Progress', value: stats.in_progress_projects, color: '#f59e0b' },
    { name: 'Completed', value: stats.completed_projects, color: '#10b981' },
  ];

  const categoryData = (stats.top_categories || []).map(c => ({
    name: c.category?.replace('_', ' ') || 'Unknown',
    value: parseInt(c.count),
  }));

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map(s => (
          <div key={s.label} className="relative overflow-hidden rounded-2xl p-5 text-white shadow-lg">
            <div className={`absolute inset-0 bg-gradient-to-br ${s.color}`} />
            <div className="relative z-10">
              <s.icon className="mb-2 h-6 w-6 opacity-80" />
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs font-medium opacity-80">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 text-base font-bold text-surface-800">Projects by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h3 className="mb-4 text-base font-bold text-surface-800">Project Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={projectStatusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={4}>
                {projectStatusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            {projectStatusData.map(d => (
              <div key={d.name} className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-xs text-surface-600">{d.name}: {d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top Freelancers */}
      {stats.top_freelancers?.length > 0 && (
        <Card>
          <h3 className="mb-4 text-base font-bold text-surface-800">Top Freelancers</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-surface-100 text-xs font-semibold uppercase text-surface-500">
                <th className="pb-3 pr-4">#</th><th className="pb-3 pr-4">Freelancer</th><th className="pb-3">Rating</th>
              </tr></thead>
              <tbody>
                {stats.top_freelancers.map((f, i) => (
                  <tr key={f.reviewee_id || i} className="border-b border-surface-50">
                    <td className="py-3 pr-4 font-bold text-surface-400">{i + 1}</td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={f.reviewee?.avatar_url} name={f.reviewee?.full_name || ''} size="sm" />
                        <span className="font-medium text-surface-800">{f.reviewee?.full_name}</span>
                      </div>
                    </td>
                    <td className="py-3"><StarRating rating={parseFloat(f.avg_rating) || 0} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <div className="mt-4 text-center">
        <p className="text-sm text-surface-400">New users this month: <strong>{stats.new_users_this_month}</strong> • New projects: <strong>{stats.new_projects_this_month}</strong></p>
      </div>
    </DashboardLayout>
  );
}
