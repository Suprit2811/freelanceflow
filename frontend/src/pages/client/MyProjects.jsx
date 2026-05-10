import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';
import { projectAPI } from '../../api/services';
import { Briefcase, Plus, Search } from 'lucide-react';

const statusColors = { open: 'info', in_progress: 'warning', completed: 'success', cancelled: 'error' };
const statusLabels = { open: 'Open', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' };
const tabs = ['all', 'open', 'in_progress', 'completed', 'cancelled'];

export default function MyProjects() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, total_pages: 1 });
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');

  const fetchProjects = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (activeTab !== 'all') params.status = activeTab;
      if (search) params.search = search;
      const { data } = await projectAPI.getMy(params);
      setProjects(data.data.projects);
      setPagination(data.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProjects(); }, [activeTab]);

  const handleSearch = (e) => { e.preventDefault(); fetchProjects(); };

  return (
    <DashboardLayout title="My Projects">
      {/* Tabs + Search */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 rounded-xl bg-surface-100 p-1">
          {tabs.map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === t ? 'bg-white text-brand-600 shadow-sm' : 'text-surface-500 hover:text-surface-700'}`}>
              {t === 'all' ? 'All' : statusLabels[t]}
            </button>
          ))}
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects..."
              className="rounded-xl border border-surface-200 bg-white py-2 pl-10 pr-4 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/10" />
          </div>
          <Button type="submit" size="sm">Search</Button>
        </form>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div>
      ) : projects.length === 0 ? (
        <EmptyState icon={Briefcase} title="No projects found"
          description={activeTab === 'all' ? "You haven't posted any projects yet. Get started!" : `No ${statusLabels[activeTab] || activeTab} projects.`}
          actionLabel="Post Your First Project" onAction={() => navigate('/projects/new')} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {projects.map(p => (
              <Card key={p.id} hover className="relative">
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-surface-900">{p.title}</h3>
                    <Badge variant="brand" className="mt-1">{p.category?.replace('_', ' ')}</Badge>
                  </div>
                  <Badge variant={statusColors[p.status]}>{statusLabels[p.status]}</Badge>
                </div>
                <div className="mb-3 flex items-center gap-4 text-sm text-surface-500">
                  <span className="font-semibold text-surface-700">${Number(p.budget_min).toLocaleString()} - ${Number(p.budget_max).toLocaleString()}</span>
                  <span>•</span>
                  <span className={p.days_remaining < 3 ? 'font-bold text-red-500' : ''}>
                    {p.days_remaining > 0 ? `${p.days_remaining} days left` : 'Deadline passed'}
                  </span>
                </div>
                <div className="mb-4 flex items-center gap-2">
                  <span className="text-sm text-surface-500">{p.bid_count} bids</span>
                  {p.top_bidders?.length > 0 && (
                    <div className="flex -space-x-2">
                      {p.top_bidders.map(b => <Avatar key={b.id} src={b.avatar_url} name={b.full_name} size="sm" />)}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  {p.status === 'open' && <Button size="sm" onClick={() => navigate(`/projects/${p.id}/bids`)}>View Bids</Button>}
                  {p.status === 'in_progress' && <Button size="sm" onClick={() => navigate(`/projects/${p.id}/tasks`)}>Manage Tasks</Button>}
                  {p.status === 'completed' && <Button size="sm" variant="secondary" onClick={() => navigate(`/projects/${p.id}`)}>View</Button>}
                  {p.status === 'cancelled' && <Button size="sm" variant="ghost" onClick={() => navigate(`/projects/${p.id}`)}>Details</Button>}
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-6">
            <Pagination currentPage={pagination.page} totalPages={pagination.total_pages} onPageChange={(p) => fetchProjects(p)} />
          </div>
        </>
      )}

      {/* FAB */}
      <button onClick={() => navigate('/projects/new')}
        className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-glow-lg transition-all hover:bg-brand-700 hover:scale-110 lg:hidden">
        <Plus className="h-6 w-6" />
      </button>
    </DashboardLayout>
  );
}
