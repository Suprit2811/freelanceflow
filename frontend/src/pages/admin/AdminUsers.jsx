import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Pagination from '../../components/ui/Pagination';
import ConfirmModal from '../../components/ui/ConfirmModal';
import Spinner from '../../components/ui/Spinner';
import { adminAPI } from '../../api/services';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';

const roleColors = { client: 'info', freelancer: 'success', admin: 'warning' };

export default function AdminUsers() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, total_pages: 1 });
  const [filters, setFilters] = useState({ search: '', role: '', is_active: '' });
  const [confirmModal, setConfirmModal] = useState({ open: false, userId: null, action: null });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (filters.search) params.search = filters.search;
      if (filters.role) params.role = filters.role;
      if (filters.is_active) params.is_active = filters.is_active;
      const { data } = await adminAPI.getUsers(params);
      setUsers(data.data.users);
      setPagination(data.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleAction = async () => {
    setActionLoading(true);
    try {
      if (confirmModal.action === 'toggle') { await adminAPI.toggleUser(confirmModal.userId); toast.success('User status updated'); }
      else { await adminAPI.deleteUser(confirmModal.userId); toast.success('User deleted'); }
      setConfirmModal({ open: false, userId: null, action: null });
      fetchUsers(pagination.page);
    } catch (err) { toast.error('Action failed'); }
    finally { setActionLoading(false); }
  };

  return (
    <DashboardLayout title="User Management">
      <Card className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
              <input type="text" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
                placeholder="Search by name or email..." className="w-full rounded-xl border border-surface-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/10" />
            </div>
          </div>
          <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="rounded-xl border border-surface-200 bg-white px-3 py-2.5 text-sm text-surface-600">
            <option value="">All Roles</option>
            <option value="client">Client</option>
            <option value="freelancer">Freelancer</option>
            <option value="admin">Admin</option>
          </select>
          <select value={filters.is_active} onChange={(e) => setFilters({ ...filters, is_active: e.target.value })}
            className="rounded-xl border border-surface-200 bg-white px-3 py-2.5 text-sm text-surface-600">
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
          <Button size="sm" onClick={() => fetchUsers()}>Filter</Button>
        </div>
      </Card>

      {loading ? <div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div> : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-surface-100 text-xs font-semibold uppercase text-surface-500">
                <th className="pb-3 pr-4">User</th><th className="pb-3 pr-4">Email</th><th className="pb-3 pr-4">Role</th>
                <th className="pb-3 pr-4">Joined</th><th className="pb-3 pr-4">Status</th><th className="pb-3">Actions</th>
              </tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-surface-50 hover:bg-surface-50">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={u.avatar_url} name={u.full_name} size="sm" />
                        <span className="font-medium text-surface-800">{u.full_name}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-surface-500">{u.email}</td>
                    <td className="py-3 pr-4"><Badge variant={roleColors[u.role]}>{u.role}</Badge></td>
                    <td className="py-3 pr-4 text-surface-500">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="py-3 pr-4">
                      <button onClick={() => setConfirmModal({ open: true, userId: u.id, action: 'toggle' })}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${u.is_active ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3">
                      <Button size="sm" variant="danger" onClick={() => setConfirmModal({ open: true, userId: u.id, action: 'delete' })}>Delete</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4"><Pagination currentPage={pagination.page} totalPages={pagination.total_pages} onPageChange={(p) => fetchUsers(p)} /></div>
        </Card>
      )}

      <ConfirmModal isOpen={confirmModal.open} onClose={() => setConfirmModal({ open: false, userId: null, action: null })}
        onConfirm={handleAction} loading={actionLoading}
        title={confirmModal.action === 'toggle' ? 'Toggle User Status?' : 'Delete User?'}
        message={confirmModal.action === 'toggle' ? 'This will activate or deactivate the user.' : 'This will soft-delete the user account.'} />
    </DashboardLayout>
  );
}
