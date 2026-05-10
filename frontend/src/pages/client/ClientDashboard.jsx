import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { projectAPI } from '../../api/services';
import { Briefcase, TrendingUp, CheckCircle, FileText, Plus, Users, ArrowRight } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const statusColors = { open: 'info', in_progress: 'warning', completed: 'success', cancelled: 'error' };
const statusLabels = { open: 'Open', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' };

export default function ClientDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, active: 0, completed: 0, totalBids: 0 });
  const [projects, setProjects] = useState([]);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allRes, activeRes, completedRes] = await Promise.all([
          projectAPI.getMy({ limit: 50 }),
          projectAPI.getMy({ status: 'in_progress', limit: 50 }),
          projectAPI.getMy({ status: 'completed', limit: 50 }),
        ]);
        const all = allRes.data.data.projects;
        const totalBids = all.reduce((sum, p) => sum + (p.bid_count || 0), 0);
        setStats({
          total: allRes.data.data.pagination.total,
          active: activeRes.data.data.pagination.total,
          completed: completedRes.data.data.pagination.total,
          totalBids,
        });
        setProjects(all.slice(0, 5));

        // Build chart data
        const statusCounts = { open: 0, in_progress: 0, completed: 0, cancelled: 0 };
        all.forEach(p => { statusCounts[p.status] = (statusCounts[p.status] || 0) + 1; });
        setChartData([
          { name: 'Open', value: statusCounts.open, fill: '#3b82f6' },
          { name: 'In Progress', value: statusCounts.in_progress, fill: '#f59e0b' },
          { name: 'Completed', value: statusCounts.completed, fill: '#10b981' },
          { name: 'Cancelled', value: statusCounts.cancelled, fill: '#ef4444' },
        ]);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return <DashboardLayout title="Dashboard"><div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div></DashboardLayout>;

  const statCards = [
    { label: 'Total Projects', value: stats.total, icon: Briefcase, color: 'from-brand-500 to-brand-600' },
    { label: 'Active Projects', value: stats.active, icon: TrendingUp, color: 'from-amber-500 to-amber-600' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Total Bids', value: stats.totalBids, icon: FileText, color: 'from-violet-500 to-violet-600' },
  ];

  return (
    <DashboardLayout title="Dashboard">
      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(s => (
          <div key={s.label} className="group relative overflow-hidden rounded-2xl bg-gradient-to-br p-6 text-white shadow-lg transition-transform hover:scale-[1.02]" style={{ backgroundImage: `linear-gradient(135deg, var(--tw-gradient-from), var(--tw-gradient-to))` }}>
            <div className={`absolute inset-0 bg-gradient-to-br ${s.color}`} />
            <div className="relative z-10">
              <s.icon className="mb-3 h-8 w-8 opacity-80" />
              <p className="text-3xl font-bold">{s.value}</p>
              <p className="mt-1 text-sm font-medium opacity-80">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 text-base font-bold text-surface-800">Projects by Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, i) => (<Bar key={i} fill={entry.fill} />))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h3 className="mb-4 text-base font-bold text-surface-800">Recent Activity</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1' }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent Projects */}
      <Card className="mb-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-surface-800">Recent Projects</h3>
          <Button variant="ghost" size="sm" onClick={() => navigate('/projects')}>View All <ArrowRight className="h-4 w-4" /></Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-surface-100 text-xs font-semibold uppercase text-surface-500">
              <th className="pb-3 pr-4">Title</th><th className="pb-3 pr-4">Category</th><th className="pb-3 pr-4">Budget</th>
              <th className="pb-3 pr-4">Bids</th><th className="pb-3 pr-4">Status</th><th className="pb-3 pr-4">Deadline</th><th className="pb-3">Action</th>
            </tr></thead>
            <tbody>
              {projects.map(p => (
                <tr key={p.id} className="border-b border-surface-50 transition-colors hover:bg-surface-50">
                  <td className="py-3 pr-4 font-medium text-surface-800">{p.title}</td>
                  <td className="py-3 pr-4"><Badge variant="brand">{p.category?.replace('_', ' ')}</Badge></td>
                  <td className="py-3 pr-4 text-surface-600">${Number(p.budget_min).toLocaleString()} - ${Number(p.budget_max).toLocaleString()}</td>
                  <td className="py-3 pr-4 text-surface-600">{p.bid_count}</td>
                  <td className="py-3 pr-4"><Badge variant={statusColors[p.status]}>{statusLabels[p.status]}</Badge></td>
                  <td className="py-3 pr-4 text-surface-600">{p.days_remaining > 0 ? `${p.days_remaining}d left` : 'Passed'}</td>
                  <td className="py-3">
                    <Button size="sm" variant="ghost" onClick={() => {
                      if (p.status === 'open') navigate(`/projects/${p.id}/bids`);
                      else if (p.status === 'in_progress') navigate(`/projects/${p.id}/tasks`);
                      else navigate(`/projects/${p.id}`);
                    }}>
                      {p.status === 'open' ? 'View Bids' : p.status === 'in_progress' ? 'Manage' : 'View'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Button icon={Plus} onClick={() => navigate('/projects/new')}>Post New Project</Button>
        <Button variant="secondary" icon={Users} onClick={() => navigate('/freelancers')}>Find Freelancers</Button>
        <Button variant="outline" onClick={() => navigate('/projects')}>View All Projects</Button>
      </div>
    </DashboardLayout>
  );
}
