import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Pagination from '../../components/ui/Pagination';
import Spinner from '../../components/ui/Spinner';
import { adminAPI } from '../../api/services';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';

const statusColors = { open: 'info', in_progress: 'warning', completed: 'success', cancelled: 'error' };
const statusLabels = { open: 'Open', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' };

export default function AdminProjects() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, total_pages: 1 });
  const [filters, setFilters] = useState({ search: '', status: '', category: '' });

  const fetchProjects = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.category) params.category = filters.category;
      const { data } = await adminAPI.getProjects(params);
      setProjects(data.data.projects);
      setPagination(data.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleStatusChange = async (projectId, newStatus) => {
    try {
      await adminAPI.updateProjectStatus(projectId, { status: newStatus });
      toast.success('Status updated');
      fetchProjects(pagination.page);
    } catch (err) { toast.error('Failed to update status'); }
  };

  return (
    <DashboardLayout title="All Projects">
      <Card className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
            <input type="text" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && fetchProjects()} placeholder="Search projects..."
              className="w-full rounded-xl border border-surface-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/10" />
          </div>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="rounded-xl border border-surface-200 bg-white px-3 py-2.5 text-sm text-surface-600">
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <Button size="sm" onClick={() => fetchProjects()}>Filter</Button>
        </div>
      </Card>

      {loading ? <div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div> : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-surface-100 text-xs font-semibold uppercase text-surface-500">
                <th className="pb-3 pr-4">Title</th><th className="pb-3 pr-4">Client</th><th className="pb-3 pr-4">Freelancer</th>
                <th className="pb-3 pr-4">Bids</th><th className="pb-3 pr-4">Status</th><th className="pb-3 pr-4">Created</th><th className="pb-3">Actions</th>
              </tr></thead>
              <tbody>
                {projects.map(p => (
                  <tr key={p.id} className="border-b border-surface-50 hover:bg-surface-50">
                    <td className="py-3 pr-4 font-medium text-surface-800">{p.title}</td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <Avatar src={p.client?.avatar_url} name={p.client?.full_name || ''} size="sm" />
                        <span className="text-surface-600">{p.client?.full_name}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-surface-500">{p.assignedFreelancer?.full_name || '—'}</td>
                    <td className="py-3 pr-4 text-surface-600">{p.bid_count}</td>
                    <td className="py-3 pr-4">
                      <select value={p.status} onChange={(e) => handleStatusChange(p.id, e.target.value)}
                        className="rounded-lg border border-surface-200 bg-white px-2 py-1 text-xs font-semibold text-surface-600">
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3 pr-4 text-surface-500">{new Date(p.created_at).toLocaleDateString()}</td>
                    <td className="py-3"><Button size="sm" variant="ghost" onClick={() => window.open(`/projects/${p.id}`, '_blank')}>View</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4"><Pagination currentPage={pagination.page} totalPages={pagination.total_pages} onPageChange={(p) => fetchProjects(p)} /></div>
        </Card>
      )}
    </DashboardLayout>
  );
}
