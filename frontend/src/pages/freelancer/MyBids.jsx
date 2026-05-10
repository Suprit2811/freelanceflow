import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';
import { bidAPI } from '../../api/services';
import { FileText } from 'lucide-react';

const statusColors = { pending: 'warning', accepted: 'success', rejected: 'error' };
const tabs = ['all', 'pending', 'accepted', 'rejected'];

export default function MyBids() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [bids, setBids] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, total_pages: 1 });
  const [activeTab, setActiveTab] = useState('all');

  const fetchBids = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (activeTab !== 'all') params.status = activeTab;
      const { data } = await bidAPI.getMy(params);
      setBids(data.data.bids);
      setPagination(data.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBids(); }, [activeTab]);

  return (
    <DashboardLayout title="My Bids">
      <div className="mb-6 flex flex-wrap gap-1 rounded-xl bg-surface-100 p-1">
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === t ? 'bg-white text-brand-600 shadow-sm' : 'text-surface-500 hover:text-surface-700'}`}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div>
      ) : bids.length === 0 ? (
        <EmptyState icon={FileText} title={`No ${activeTab === 'all' ? '' : activeTab} bids`}
          description="Start bidding on projects to see your bids here."
          actionLabel="Browse Projects" onAction={() => navigate('/browse')} />
      ) : (
        <>
          <div className="space-y-4">
            {bids.map(bid => (
              <Card key={bid.id}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <h3 className="font-bold text-surface-900">{bid.project?.title}</h3>
                      <Badge variant={statusColors[bid.status]}>{bid.status}</Badge>
                    </div>
                    <div className="mb-2 flex flex-wrap gap-2 text-sm text-surface-500">
                      <Badge variant="brand">{bid.project?.category?.replace('_', ' ')}</Badge>
                      <span>by {bid.project?.client?.full_name}</span>
                    </div>
                    <div className="mb-2 flex flex-wrap gap-4 text-sm">
                      <span className="text-surface-600">Your bid: <strong className="text-brand-600">${Number(bid.bid_amount).toLocaleString()}</strong></span>
                      <span className="text-surface-500">Budget: ${Number(bid.project?.budget_min).toLocaleString()} - ${Number(bid.project?.budget_max).toLocaleString()}</span>
                      <span className="text-surface-500">{bid.delivery_days} days delivery</span>
                    </div>
                    <p className="line-clamp-2 text-sm text-surface-400">{bid.cover_letter}</p>
                    <p className="mt-1 text-xs text-surface-400">Submitted {new Date(bid.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    {bid.status === 'accepted' && bid.project?.status === 'in_progress' && (
                      <Button size="sm" onClick={() => navigate(`/my-work/${bid.project?.id}/tasks`)}>Task Board</Button>
                    )}
                    {bid.status === 'pending' && (
                      <>
                        <Button size="sm" variant="secondary" onClick={() => navigate(`/projects/${bid.project?.id}`)}>Edit</Button>
                        <Button size="sm" variant="ghost" onClick={async () => {
                          try { await bidAPI.delete(bid.id); fetchBids(); } catch {}
                        }}>Withdraw</Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-6">
            <Pagination currentPage={pagination.page} totalPages={pagination.total_pages} onPageChange={(p) => fetchBids(p)} />
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
