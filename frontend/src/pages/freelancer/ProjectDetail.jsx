import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import StarRating from '../../components/ui/StarRating';
import Textarea from '../../components/ui/Textarea';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import { projectAPI, bidAPI } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Calendar, DollarSign, Users, Clock } from 'lucide-react';

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState(null);
  const [myBid, setMyBid] = useState(null);
  const [bidForm, setBidForm] = useState({ bid_amount: '', delivery_days: '', cover_letter: '' });
  const [bidLoading, setBidLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await projectAPI.getOne(id);
        setProject(data.data.project);

        if (user?.role === 'freelancer') {
          try {
            const bidsRes = await bidAPI.getMy({ limit: 50 });
            const existing = bidsRes.data.data.bids.find(b => b.project?.id === id);
            if (existing) {
              setMyBid(existing);
              setBidForm({ bid_amount: existing.bid_amount, delivery_days: existing.delivery_days, cover_letter: existing.cover_letter });
            }
          } catch {}
        }
      } catch (err) { toast.error('Failed to load project'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [id, user]);

  const handleBidSubmit = async () => {
    const errs = {};
    if (!bidForm.bid_amount || parseFloat(bidForm.bid_amount) < 1) errs.bid_amount = 'Required';
    if (!bidForm.delivery_days || parseInt(bidForm.delivery_days) < 1) errs.delivery_days = 'Required';
    if (!bidForm.cover_letter || bidForm.cover_letter.length < 100) errs.cover_letter = 'Min 100 characters';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setBidLoading(true);
    try {
      if (myBid && editMode) {
        await bidAPI.update(myBid.id, { bid_amount: parseFloat(bidForm.bid_amount), delivery_days: parseInt(bidForm.delivery_days), cover_letter: bidForm.cover_letter });
        toast.success('Bid updated!');
      } else {
        const { data } = await bidAPI.create(id, { bid_amount: parseFloat(bidForm.bid_amount), delivery_days: parseInt(bidForm.delivery_days), cover_letter: bidForm.cover_letter });
        if (data.data.warning) toast(data.data.warning, { icon: '⚠️' });
        else toast.success('Bid submitted!');
        setMyBid(data.data.bid);
      }
      setEditMode(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setBidLoading(false); }
  };

  const handleWithdraw = async () => {
    try {
      await bidAPI.delete(myBid.id);
      toast.success('Bid withdrawn');
      setMyBid(null);
      setBidForm({ bid_amount: '', delivery_days: '', cover_letter: '' });
    } catch (err) { toast.error('Failed to withdraw bid'); }
  };

  if (loading) return <DashboardLayout title="Project Details"><div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div></DashboardLayout>;
  if (!project) return <DashboardLayout title="Project Details"><p>Project not found.</p></DashboardLayout>;

  const isFreelancer = user?.role === 'freelancer';
  const isOpen = project.status === 'open';

  return (
    <DashboardLayout title="Project Details">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Project Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="mb-4 flex items-start justify-between">
              <div>
                <Badge variant="brand" className="mb-2">{project.category?.replace('_', ' ')}</Badge>
                <h1 className="text-2xl font-bold text-surface-900">{project.title}</h1>
              </div>
              <Badge variant={isOpen ? 'info' : project.status === 'in_progress' ? 'warning' : project.status === 'completed' ? 'success' : 'error'}>
                {project.status?.replace('_', ' ')}
              </Badge>
            </div>
            <p className="mb-6 whitespace-pre-wrap text-sm text-surface-600 leading-relaxed">{project.description}</p>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl bg-surface-50 p-3 text-center">
                <DollarSign className="mx-auto mb-1 h-5 w-5 text-brand-500" />
                <p className="text-xs text-surface-500">Budget</p>
                <p className="text-sm font-bold text-surface-800">${Number(project.budget_min).toLocaleString()} - ${Number(project.budget_max).toLocaleString()}</p>
              </div>
              <div className="rounded-xl bg-surface-50 p-3 text-center">
                <Calendar className="mx-auto mb-1 h-5 w-5 text-brand-500" />
                <p className="text-xs text-surface-500">Deadline</p>
                <p className="text-sm font-bold text-surface-800">{new Date(project.deadline).toLocaleDateString()}</p>
              </div>
              <div className="rounded-xl bg-surface-50 p-3 text-center">
                <Users className="mx-auto mb-1 h-5 w-5 text-brand-500" />
                <p className="text-xs text-surface-500">Bids</p>
                <p className="text-sm font-bold text-surface-800">{project.bid_count}</p>
              </div>
              <div className="rounded-xl bg-surface-50 p-3 text-center">
                <Clock className="mx-auto mb-1 h-5 w-5 text-brand-500" />
                <p className="text-xs text-surface-500">Time Left</p>
                <p className={`text-sm font-bold ${project.days_remaining < 3 ? 'text-red-500' : 'text-surface-800'}`}>
                  {project.days_remaining > 0 ? `${project.days_remaining} days` : 'Expired'}
                </p>
              </div>
            </div>

            {project.required_skills?.length > 0 && (
              <div className="mt-4">
                <h4 className="mb-2 text-sm font-bold text-surface-700">Required Skills</h4>
                <div className="flex flex-wrap gap-2">{project.required_skills.map(s => <Badge key={s}>{s}</Badge>)}</div>
              </div>
            )}
            <div className="mt-4">
              <Badge variant="neutral" className="capitalize">Experience: {project.experience_level}</Badge>
            </div>
          </Card>

          {/* Client Info */}
          {project.client && (
            <Card>
              <h3 className="mb-4 text-base font-bold text-surface-800">About the Client</h3>
              <div className="flex items-center gap-4">
                <Avatar src={project.client.avatar_url} name={project.client.full_name} size="lg" />
                <div>
                  <h4 className="font-semibold text-surface-900">{project.client.full_name}</h4>
                  {project.client.avg_rating && <StarRating rating={project.client.avg_rating} />}
                  <p className="text-xs text-surface-400">Member since {new Date(project.client.created_at).toLocaleDateString()} • {project.client.projects_posted} projects posted</p>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right: Bid Form */}
        {isFreelancer && (
          <div className="lg:sticky lg:top-24">
            <Card>
              <h3 className="mb-4 text-base font-bold text-surface-800">
                {myBid && !editMode ? 'Your Bid' : myBid && editMode ? 'Edit Bid' : 'Place a Bid'}
              </h3>

              {!isOpen && !myBid && (
                <p className="text-sm text-surface-500">This project is no longer accepting bids.</p>
              )}

              {myBid && !editMode ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-surface-50 p-3">
                    <p className="text-xs text-surface-400">Your Bid Amount</p>
                    <p className="text-lg font-bold text-brand-600">${Number(myBid.bid_amount).toLocaleString()}</p>
                  </div>
                  <div className="rounded-xl bg-surface-50 p-3">
                    <p className="text-xs text-surface-400">Delivery</p>
                    <p className="font-semibold text-surface-800">{myBid.delivery_days} days</p>
                  </div>
                  <Badge variant={myBid.status === 'pending' ? 'warning' : myBid.status === 'accepted' ? 'success' : 'error'}>Status: {myBid.status}</Badge>
                  {myBid.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => setEditMode(true)}>Edit</Button>
                      <Button size="sm" variant="danger" onClick={handleWithdraw}>Withdraw</Button>
                    </div>
                  )}
                </div>
              ) : (isOpen || editMode) ? (
                <div className="space-y-4">
                  <div>
                    <Input label="Bid Amount ($)" type="number" value={bidForm.bid_amount} onChange={(e) => setBidForm({ ...bidForm, bid_amount: e.target.value })} error={errors.bid_amount} placeholder="Enter amount" />
                    <p className="mt-1 text-xs text-surface-400">Budget: ${Number(project.budget_min).toLocaleString()} - ${Number(project.budget_max).toLocaleString()}</p>
                  </div>
                  <Input label="Delivery Days" type="number" value={bidForm.delivery_days} onChange={(e) => setBidForm({ ...bidForm, delivery_days: e.target.value })} error={errors.delivery_days} placeholder="e.g. 14" />
                  <Textarea label="Cover Letter" value={bidForm.cover_letter} onChange={(e) => setBidForm({ ...bidForm, cover_letter: e.target.value })} error={errors.cover_letter} maxLength={5000} placeholder="Why are you the best fit? (min 100 chars)" />
                  <div className="flex gap-2">
                    {editMode && <Button variant="ghost" onClick={() => setEditMode(false)}>Cancel</Button>}
                    <Button onClick={handleBidSubmit} loading={bidLoading} className="flex-1">{editMode ? 'Update Bid' : 'Submit Bid'}</Button>
                  </div>
                </div>
              ) : null}
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
