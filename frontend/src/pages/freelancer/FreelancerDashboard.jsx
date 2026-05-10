import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import StarRating from '../../components/ui/StarRating';
import ProgressBar from '../../components/ui/ProgressBar';
import { bidAPI, projectAPI, reviewAPI } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { FileText, Award, Briefcase, Star } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const statusColors = { pending: 'warning', accepted: 'success', rejected: 'error' };

export default function FreelancerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalBids: 0, accepted: 0, activeProjects: 0, avgRating: 0 });
  const [bidChart, setBidChart] = useState([]);
  const [recentBids, setRecentBids] = useState([]);
  const [activeWork, setActiveWork] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allBidsRes, acceptedRes, reviewsRes] = await Promise.all([
          bidAPI.getMy({ limit: 50 }),
          bidAPI.getMy({ status: 'accepted', limit: 50 }),
          reviewAPI.getByUser(user.id),
        ]);

        const allBids = allBidsRes.data.data.bids;
        const accepted = acceptedRes.data.data.bids;
        const activeProjects = accepted.filter(b => b.project?.status === 'in_progress');

        let pending = 0, acc = 0, rej = 0;
        allBids.forEach(b => { if (b.status === 'pending') pending++; else if (b.status === 'accepted') acc++; else rej++; });

        setStats({
          totalBids: allBidsRes.data.data.pagination.total,
          accepted: acc,
          activeProjects: activeProjects.length,
          avgRating: reviewsRes.data.data.avg_rating || 0,
        });

        setBidChart([
          { name: 'Pending', value: pending, color: '#f59e0b' },
          { name: 'Accepted', value: acc, color: '#10b981' },
          { name: 'Rejected', value: rej, color: '#ef4444' },
        ]);

        setRecentBids(allBids.slice(0, 5));
        setActiveWork(activeProjects);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [user.id]);

  if (loading) return <DashboardLayout title="Dashboard"><div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div></DashboardLayout>;

  const statCards = [
    { label: 'Total Bids', value: stats.totalBids, icon: FileText, color: 'from-brand-500 to-brand-600' },
    { label: 'Bids Accepted', value: stats.accepted, icon: Award, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Active Projects', value: stats.activeProjects, icon: Briefcase, color: 'from-amber-500 to-amber-600' },
    { label: 'Avg Rating', value: stats.avgRating > 0 ? stats.avgRating.toFixed(1) : 'N/A', icon: Star, color: 'from-violet-500 to-violet-600' },
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(s => (
          <div key={s.label} className="relative overflow-hidden rounded-2xl p-6 text-white shadow-lg">
            <div className={`absolute inset-0 bg-gradient-to-br ${s.color}`} />
            <div className="relative z-10">
              <s.icon className="mb-3 h-8 w-8 opacity-80" />
              <p className="text-3xl font-bold">{s.value}</p>
              <p className="mt-1 text-sm font-medium opacity-80">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 text-base font-bold text-surface-800">Bid Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={bidChart} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={4}>
                {bidChart.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4">
            {bidChart.map(b => (
              <div key={b.name} className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: b.color }} />
                <span className="text-xs text-surface-600">{b.name}: {b.value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 text-base font-bold text-surface-800">Active Work</h3>
          {activeWork.length === 0 ? (
            <p className="py-8 text-center text-sm text-surface-400">No active projects</p>
          ) : (
            <div className="space-y-4">
              {activeWork.map(bid => (
                <div key={bid.id} className="rounded-xl border border-surface-200 p-4">
                  <h4 className="mb-1 text-sm font-semibold text-surface-800">{bid.project?.title}</h4>
                  <p className="mb-2 text-xs text-surface-400">{bid.project?.client?.full_name}</p>
                  <Button size="sm" variant="ghost" onClick={() => navigate(`/my-work/${bid.project?.id}/tasks`)}>View Task Board →</Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card>
        <h3 className="mb-4 text-base font-bold text-surface-800">Recent Bids</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-surface-100 text-xs font-semibold uppercase text-surface-500">
              <th className="pb-3 pr-4">Project</th><th className="pb-3 pr-4">Amount</th><th className="pb-3 pr-4">Date</th><th className="pb-3">Status</th>
            </tr></thead>
            <tbody>{recentBids.map(b => (
              <tr key={b.id} className="border-b border-surface-50 hover:bg-surface-50">
                <td className="py-3 pr-4 font-medium text-surface-800">{b.project?.title}</td>
                <td className="py-3 pr-4 text-surface-600">${Number(b.bid_amount).toLocaleString()}</td>
                <td className="py-3 pr-4 text-surface-500">{new Date(b.created_at).toLocaleDateString()}</td>
                <td className="py-3"><Badge variant={statusColors[b.status]}>{b.status}</Badge></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </DashboardLayout>
  );
}
