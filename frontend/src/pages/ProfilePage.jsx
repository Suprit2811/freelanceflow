import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Textarea from '../components/ui/Textarea';
import StarRating from '../components/ui/StarRating';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { useAuth } from '../context/AuthContext';
import { userAPI, reviewAPI, projectAPI } from '../api/services';
import toast from 'react-hot-toast';
import { MapPin, DollarSign, Calendar, Star, Briefcase, Award, Edit3, Camera, MessageSquare, ExternalLink } from 'lucide-react';

const SKILL_OPTIONS = ['JavaScript', 'React', 'Python', 'Node.js', 'TypeScript', 'Vue.js', 'Angular', 'Flutter', 'Swift', 'Kotlin', 'PostgreSQL', 'MongoDB', 'AWS', 'Docker', 'Figma', 'GraphQL', 'PHP', 'Laravel', 'Django', 'Ruby on Rails'];

export default function ProfilePage() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const isOwnProfile = !id || id === user?.id;
  const profileId = isOwnProfile ? user?.id : id;

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const [profRes, revRes] = await Promise.all([
          userAPI.getProfile(profileId),
          reviewAPI.getByUser(profileId, { limit: 20 }),
        ]);
        setProfile(profRes.data.data.user);
        setReviews(revRes.data.data.reviews || []);

        if (profRes.data.data.user.role === 'client') {
          try {
            const projRes = isOwnProfile ? await projectAPI.getMy({ limit: 20 }) : { data: { data: { projects: [] } } };
            setProjects(projRes.data.data.projects || []);
          } catch {}
        }
      } catch { toast.error('Failed to load profile'); }
      finally { setLoading(false); }
    };
    if (profileId) fetch();
  }, [profileId]);

  const startEdit = () => {
    setEditForm({
      full_name: profile.full_name || '', bio: profile.bio || '',
      location: profile.location || '', hourly_rate: profile.hourly_rate || '',
      skills: profile.skills || [],
    });
    setEditOpen(true);
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile(editForm);
      setProfile(prev => ({ ...prev, ...data.data.user }));
      if (isOwnProfile) updateUser({ ...user, ...data.data.user });
      toast.success('Profile updated');
      setEditOpen(false);
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  const saveAvatar = async () => {
    if (!avatarUrl.trim()) return;
    setSaving(true);
    try {
      const { data } = await userAPI.updateAvatar({ avatar_url: avatarUrl });
      setProfile(prev => ({ ...prev, avatar_url: data.data.user.avatar_url }));
      if (isOwnProfile) updateUser({ ...user, avatar_url: data.data.user.avatar_url });
      toast.success('Avatar updated');
      setAvatarOpen(false);
      setAvatarUrl('');
    } catch { toast.error('Failed to update avatar'); }
    finally { setSaving(false); }
  };

  const toggleSkill = (skill) => {
    setEditForm(prev => ({
      ...prev,
      skills: prev.skills.includes(skill) ? prev.skills.filter(s => s !== skill) : [...prev.skills, skill],
    }));
  };

  const role = profile?.role;
  const tabs = role === 'freelancer'
    ? [{ key: 'overview', label: 'Overview' }, { key: 'portfolio', label: 'Portfolio' }, { key: 'reviews', label: 'Reviews' }, { key: 'stats', label: 'Stats' }]
    : [{ key: 'overview', label: 'Overview' }, { key: 'projects', label: 'Projects' }, { key: 'reviews', label: 'Reviews' }];

  if (loading) return <DashboardLayout title="Profile"><div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div></DashboardLayout>;
  if (!profile) return <DashboardLayout title="Profile"><EmptyState title="User not found" /></DashboardLayout>;

  const statusColors = { open: 'info', in_progress: 'warning', completed: 'success', cancelled: 'error' };

  return (
    <DashboardLayout title="Profile">
      <div className="animate-fade-in grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6">
          <Card>
            <div className="text-center">
              <div className="relative mx-auto mb-4 inline-block">
                <Avatar src={profile.avatar_url} name={profile.full_name} size="xl" />
                {isOwnProfile && (
                  <button onClick={() => setAvatarOpen(true)} className="absolute bottom-0 right-0 rounded-full bg-brand-600 p-1.5 text-white shadow-md transition-all hover:bg-brand-700">
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <h2 className="text-xl font-bold text-surface-900">{profile.full_name}</h2>
              <Badge variant={role === 'client' ? 'info' : role === 'freelancer' ? 'success' : 'warning'} className="mt-1">{role}</Badge>

              <div className="mt-4 space-y-2 text-sm text-surface-500">
                {profile.location && <p className="flex items-center justify-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {profile.location}</p>}
                {profile.hourly_rate && <p className="flex items-center justify-center gap-1.5"><DollarSign className="h-3.5 w-3.5" /> <span className="font-mono font-semibold text-surface-800">${profile.hourly_rate}</span>/hr</p>}
                <p className="flex items-center justify-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Member since {new Date(profile.created_at).toLocaleDateString()}</p>
              </div>

              {profile.avg_rating > 0 && (
                <div className="mt-3 flex items-center justify-center gap-2">
                  <StarRating rating={profile.avg_rating} />
                  <span className="text-xs text-surface-400">({profile.total_reviews || 0} reviews)</span>
                </div>
              )}

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-surface-50 p-2.5"><p className="text-lg font-bold text-brand-600">{profile.completed_projects || 0}</p><p className="text-[10px] text-surface-400">Completed</p></div>
                <div className="rounded-xl bg-surface-50 p-2.5"><p className="text-lg font-bold text-brand-600">{profile.total_reviews || 0}</p><p className="text-[10px] text-surface-400">Reviews</p></div>
                <div className="rounded-xl bg-surface-50 p-2.5"><p className="text-lg font-bold text-brand-600">{profile.avg_rating?.toFixed(1) || 'N/A'}</p><p className="text-[10px] text-surface-400">Rating</p></div>
              </div>

              <div className="mt-4 flex gap-2 justify-center">
                {isOwnProfile && <Button size="sm" icon={Edit3} onClick={startEdit}>Edit Profile</Button>}
                {!isOwnProfile && role === 'freelancer' && user?.role === 'client' && (
                  <Button size="sm" onClick={() => navigate('/projects/new')}>Hire This Freelancer</Button>
                )}
                {!isOwnProfile && <Button size="sm" variant="secondary" icon={MessageSquare} onClick={() => toast('Direct messaging coming soon!', { icon: '💬' })}>Message</Button>}
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column - Tabs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex gap-1 rounded-xl bg-surface-100 p-1">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-all ${activeTab === t.key ? 'bg-white text-brand-600 shadow-sm' : 'text-surface-500 hover:text-surface-700'}`}>
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <Card className="animate-fade-in">
              <h3 className="mb-3 text-base font-semibold text-surface-800">About</h3>
              <p className="text-sm text-surface-600 leading-relaxed whitespace-pre-wrap">{profile.bio || 'No bio added yet.'}</p>
              {role === 'freelancer' && profile.skills?.length > 0 && (
                <div className="mt-5">
                  <h4 className="mb-2 text-sm font-semibold text-surface-700">Skills</h4>
                  <div className="flex flex-wrap gap-2">{profile.skills.map(s => <Badge key={s}>{s}</Badge>)}</div>
                </div>
              )}
              {role === 'freelancer' && profile.hourly_rate && (
                <div className="mt-5 rounded-xl bg-gradient-to-r from-brand-50 to-accent-50 p-4">
                  <p className="text-xs text-surface-500">Hourly Rate</p>
                  <p className="text-2xl font-bold font-mono text-brand-600">${profile.hourly_rate}<span className="text-sm font-normal text-surface-400">/hr</span></p>
                </div>
              )}
            </Card>
          )}

          {activeTab === 'portfolio' && role === 'freelancer' && (
            <Card className="animate-fade-in">
              <h3 className="mb-4 text-base font-semibold text-surface-800">Completed Projects</h3>
              {(profile.portfolio || []).length === 0 ? (
                <EmptyState icon={Briefcase} title="No completed projects yet" description="Completed projects will appear here as a portfolio." />
              ) : (
                <div className="space-y-3">
                  {profile.portfolio.map((p, i) => (
                    <div key={i} className="flex items-center justify-between rounded-xl border border-surface-100 p-4 transition-all hover:shadow-sm">
                      <div><h4 className="font-medium text-surface-800">{p.title}</h4><p className="text-xs text-surface-400">{new Date(p.completed_at).toLocaleDateString()}</p></div>
                      {p.rating && <StarRating rating={p.rating} />}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'reviews' && (
            <Card className="animate-fade-in">
              <h3 className="mb-4 text-base font-semibold text-surface-800">Reviews ({reviews.length})</h3>
              {reviews.length === 0 ? (
                <EmptyState icon={Star} title="No reviews yet" description="Reviews will appear here after completing projects." />
              ) : (
                <div className="space-y-4">
                  {reviews.map(r => (
                    <div key={r.id} className="border-b border-surface-100 pb-4 last:border-0">
                      <div className="flex items-center gap-3 mb-2">
                        <Avatar src={r.reviewer?.avatar_url} name={r.reviewer?.full_name} size="sm" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-surface-800">{r.reviewer?.full_name}</p>
                          <StarRating rating={r.rating} />
                        </div>
                        <span className="text-xs text-surface-400">{new Date(r.created_at).toLocaleDateString()}</span>
                      </div>
                      {r.comment && <p className="text-sm text-surface-600 ml-11">{r.comment}</p>}
                      <p className="mt-1 text-xs text-surface-400 ml-11">Project: {r.project?.title}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'stats' && role === 'freelancer' && (
            <Card className="animate-fade-in">
              <h3 className="mb-4 text-base font-semibold text-surface-800">Freelancer Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-brand-50 p-4 text-center">
                  <Award className="mx-auto mb-2 h-6 w-6 text-brand-500" />
                  <p className="text-2xl font-bold text-brand-600">{profile.completed_projects || 0}</p>
                  <p className="text-xs text-surface-500">Projects Completed</p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4 text-center">
                  <Star className="mx-auto mb-2 h-6 w-6 text-emerald-500" />
                  <p className="text-2xl font-bold text-emerald-600">{profile.avg_rating?.toFixed(1) || 'N/A'}</p>
                  <p className="text-xs text-surface-500">Avg Rating</p>
                </div>
                <div className="rounded-xl bg-amber-50 p-4 text-center">
                  <Briefcase className="mx-auto mb-2 h-6 w-6 text-amber-500" />
                  <p className="text-2xl font-bold text-amber-600">{profile.total_bids || 0}</p>
                  <p className="text-xs text-surface-500">Total Bids</p>
                </div>
                <div className="rounded-xl bg-violet-50 p-4 text-center">
                  <DollarSign className="mx-auto mb-2 h-6 w-6 text-violet-500" />
                  <p className="text-2xl font-bold text-violet-600">{profile.total_reviews || 0}</p>
                  <p className="text-xs text-surface-500">Total Reviews</p>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'projects' && role === 'client' && isOwnProfile && (
            <Card className="animate-fade-in">
              <h3 className="mb-4 text-base font-semibold text-surface-800">My Projects</h3>
              {projects.length === 0 ? (
                <EmptyState icon={Briefcase} title="No projects yet" actionLabel="Post a Project" onAction={() => navigate('/projects/new')} />
              ) : (
                <div className="space-y-3">
                  {projects.map(p => (
                    <div key={p.id} onClick={() => navigate(`/projects/${p.id}`)} className="flex cursor-pointer items-center justify-between rounded-xl border border-surface-100 p-4 transition-all hover:shadow-sm hover:border-brand-200">
                      <div><h4 className="font-medium text-surface-800">{p.title}</h4><p className="text-xs text-surface-400">{p.category?.replace('_', ' ')} • {new Date(p.created_at).toLocaleDateString()}</p></div>
                      <Badge variant={statusColors[p.status]}>{p.status?.replace('_', ' ')}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Profile" size="lg">
        <div className="space-y-4">
          <Input label="Full Name" value={editForm.full_name || ''} onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })} />
          <Textarea label="Bio" value={editForm.bio || ''} onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })} maxLength={1000} />
          <Input label="Location" value={editForm.location || ''} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })} placeholder="City, Country" />
          {role === 'freelancer' && (
            <>
              <Input label="Hourly Rate ($)" type="number" value={editForm.hourly_rate || ''} onChange={(e) => setEditForm({ ...editForm, hourly_rate: e.target.value })} />
              <div>
                <label className="mb-2 block text-sm font-medium text-surface-700">Skills</label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.map(s => (
                    <button key={s} onClick={() => toggleSkill(s)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${editForm.skills?.includes(s) ? 'bg-brand-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={saveProfile} loading={saving}>Save Changes</Button>
          </div>
        </div>
      </Modal>

      {/* Avatar URL Modal */}
      <Modal isOpen={avatarOpen} onClose={() => setAvatarOpen(false)} title="Change Profile Photo" size="sm">
        <div className="space-y-4">
          <Input label="Image URL" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://example.com/photo.jpg" />
          {avatarUrl && <img src={avatarUrl} alt="Preview" className="mx-auto h-24 w-24 rounded-full object-cover" onError={(e) => e.target.style.display = 'none'} />}
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setAvatarOpen(false)}>Cancel</Button>
            <Button onClick={saveAvatar} loading={saving}>Save</Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
