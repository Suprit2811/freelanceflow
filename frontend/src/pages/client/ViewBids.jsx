import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import StarRating from '../../components/ui/StarRating';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmModal from '../../components/ui/ConfirmModal';
import Spinner from '../../components/ui/Spinner';
import { projectAPI, bidAPI } from '../../api/services';
import toast from 'react-hot-toast';
import { FileText, ArrowUpDown } from 'lucide-react';

export default function ViewBids() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [bids, setBids] = useState([]);
  const [project, setProject] = useState(null);
  const [sort, setSort] = useState('newest');
  const [actionLoading, setActionLoading] = useState(null);
  const [confirmModal, setConfirmModal] = useState({ open: false, bidId: null, action: null });
  const [expandedBid, setExpandedBid] = useState(null);

  const fetchBids = async () => {
    try {
      const { data } = await projectAPI.getBids(id, { sort });
      setBids(data.data.bids);
      setProject(data.data.project);
    } catch (err) { toast.error('Failed to load bids'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBids(); }, [id, sort]);

  const handleAction = async () => {
    const { bidId, action } = confirmModal;
    setActionLoading(bidId);
    try {
      if (action === 'accept') { await bidAPI.accept(bidId); toast.success('Bid accepted!'); }
      else { await bidAPI.reject(bidId); toast.success('Bid rejected'); }
      setConfirmModal({ open: false, bidId: null, action: null });
      fetchBids();
    } catch (err) { toast.error(err.response?.data?.message || 'Action failed'); }
    finally { setActionLoading(null); }
  };

  if (loading) return <DashboardLayout title="View Bids"><div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div></DashboardLayout>;

  return (
    <DashboardLayout title="View Bids">
      {/* Project summary */}
      {project && (
        <Card className="mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1">
              <h2 className="text-lg font-bold text-surface-900">{project.title}</h2>
              <p className="text-sm text-surface-500">Budget: ${Number(project.budget_min).toLocaleString()} - ${Number(project.budget_max).toLocaleString()} • Deadline: {new Date(project.deadline).toLocaleDateString()}</p>
            </div>
            <Badge variant={project.status === 'open' ? 'info' : 'warning'}>{project.status}</Badge>
          </div>
        </Card>
      )}

      {/* Sort */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-bold text-surface-800">{bids.length} Bid{bids.length !== 1 ? 's' : ''}</h3>
        <div className="flex items-center gap-2">
          <ArrowUpDown className="h-4 w-4 text-surface-400" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border border-surface-200 bg-white px-3 py-1.5 text-sm text-surface-600">
            <option value="newest">Most Recent</option>
            <option value="lowest">Lowest Price</option>
            <option value="highest_rated">Highest Rated</option>
          </select>
        </div>
      </div>

      {bids.length === 0 ? (
        <EmptyState icon={FileText} title="No bids yet" description="Your project was just posted! Freelancers will start bidding soon." />
      ) : (
        <div className="space-y-4">
          {bids.map(bid => (
            <Card key={bid.id}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <Avatar src={bid.freelancer?.avatar_url} name={bid.freelancer?.full_name} size="lg" />
                <div className="flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <h4 className="font-bold text-surface-900">{bid.freelancer?.full_name}</h4>
                    <StarRating rating={bid.freelancer?.avg_rating || 0} />
                    {bid.freelancer?.location && <span className="text-xs text-surface-400">📍 {bid.freelancer.location}</span>}
                  </div>
                  <div className="mb-2 flex flex-wrap gap-3 text-sm">
                    <span className="font-semibold text-brand-600">${Number(bid.bid_amount).toLocaleString()}</span>
                    <span className="text-surface-500">•</span>
                    <span className="text-surface-600">{bid.delivery_days} day{bid.delivery_days > 1 ? 's' : ''} delivery</span>
                  </div>
                  <p className={`text-sm text-surface-600 ${expandedBid === bid.id ? '' : 'line-clamp-2'}`}>{bid.cover_letter}</p>
                  {bid.cover_letter?.length > 150 && (
                    <button onClick={() => setExpandedBid(expandedBid === bid.id ? null : bid.id)} className="mt-1 text-xs font-medium text-brand-600 hover:text-brand-700">
                      {expandedBid === bid.id ? 'Show less' : 'Read more'}
                    </button>
                  )}
                </div>
                <div className="flex gap-2 sm:flex-col">
                  {bid.status === 'pending' ? (
                    <>
                      <Button size="sm" onClick={() => setConfirmModal({ open: true, bidId: bid.id, action: 'accept' })}
                        className="bg-emerald-600 hover:bg-emerald-700">Accept</Button>
                      <Button size="sm" variant="outline" onClick={() => setConfirmModal({ open: true, bidId: bid.id, action: 'reject' })}
                        className="border-red-300 text-red-600 hover:bg-red-50">Reject</Button>
                    </>
                  ) : (
                    <Badge variant={bid.status === 'accepted' ? 'success' : 'error'}>{bid.status}</Badge>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmModal isOpen={confirmModal.open} onClose={() => setConfirmModal({ open: false, bidId: null, action: null })}
        onConfirm={handleAction} loading={!!actionLoading}
        title={confirmModal.action === 'accept' ? 'Accept this bid?' : 'Reject this bid?'}
        message={confirmModal.action === 'accept' ? 'Accepting will reject all other bids and start the project.' : 'This freelancer will be notified.'}
        confirmLabel={confirmModal.action === 'accept' ? 'Accept Bid' : 'Reject Bid'}
        variant={confirmModal.action === 'accept' ? 'primary' : 'danger'} />
    </DashboardLayout>
  );
}
