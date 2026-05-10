import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Input from '../../components/ui/Input';
import StarRating from '../../components/ui/StarRating';
import Pagination from '../../components/ui/Pagination';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import SkeletonCard from '../../components/ui/SkeletonCard';
import { userAPI } from '../../api/services';
import { useDebounce } from '../../hooks';
import toast from 'react-hot-toast';
import { Search, SlidersHorizontal, X, Users } from 'lucide-react';

const SKILL_OPTIONS = ['JavaScript', 'React', 'Python', 'Node.js', 'TypeScript', 'Vue.js', 'Angular', 'Flutter', 'Swift', 'Kotlin', 'PostgreSQL', 'MongoDB', 'AWS', 'Docker', 'Figma', 'GraphQL'];
const SORT_OPTIONS = [
  { value: 'rating_desc', label: 'Top Rated' },
  { value: 'reviews_desc', label: 'Most Reviews' },
  { value: 'rate_asc', label: 'Lowest Rate' },
  { value: 'rate_desc', label: 'Highest Rate' },
  { value: 'newest', label: 'Newest' },
];

export default function BrowseFreelancers() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [freelancers, setFreelancers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, total_pages: 1 });
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('rating_desc');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ skills: [], min_rate: '', max_rate: '', min_rating: 0, location: '' });

  const debouncedSearch = useDebounce(search, 400);

  const fetchFreelancers = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 12, sort };
      if (debouncedSearch) params.search = debouncedSearch;
      if (filters.skills.length > 0) params.skills = filters.skills.join(',');
      if (filters.min_rate) params.min_rate = filters.min_rate;
      if (filters.max_rate) params.max_rate = filters.max_rate;
      if (filters.min_rating) params.min_rating = filters.min_rating;
      if (filters.location) params.location = filters.location;
      const { data } = await userAPI.getFreelancers(params);
      setFreelancers(data.data.freelancers || data.data.users || []);
      setPagination(data.data.pagination || { total: 0, page: 1, total_pages: 1 });
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchFreelancers(); }, [debouncedSearch, sort]);

  const toggleSkill = (skill) => setFilters(prev => ({ ...prev, skills: prev.skills.includes(skill) ? prev.skills.filter(s => s !== skill) : [...prev.skills, skill] }));
  const clearFilters = () => { setFilters({ skills: [], min_rate: '', max_rate: '', min_rating: 0, location: '' }); setSearch(''); };
  const applyFilters = () => { fetchFreelancers(); setShowFilters(false); };
  const activeFilterCount = filters.skills.length + (filters.min_rate ? 1 : 0) + (filters.max_rate ? 1 : 0) + (filters.min_rating ? 1 : 0) + (filters.location ? 1 : 0);

  return (
    <DashboardLayout title="Browse Freelancers">
      <div className="animate-fade-in">
        {/* Search + Sort Bar */}
        <Card className="mb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, skills, or location..."
                className="w-full rounded-xl border border-surface-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/10" />
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-surface-200 bg-white px-3 py-2.5 text-sm text-surface-600">
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <Button variant="secondary" size="sm" icon={SlidersHorizontal} onClick={() => setShowFilters(!showFilters)}>
              Filters {activeFilterCount > 0 && <span className="ml-1 rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] text-white">{activeFilterCount}</span>}
            </Button>
          </div>
        </Card>

        {/* Filter Panel */}
        {showFilters && (
          <Card className="mb-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-surface-800">Filters</h3>
              <button onClick={() => setShowFilters(false)} className="text-surface-400 hover:text-surface-600"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-surface-600">Skills</label>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                  {SKILL_OPTIONS.map(s => (
                    <button key={s} onClick={() => toggleSkill(s)}
                      className={`rounded-lg px-2 py-1 text-xs font-medium transition-all ${filters.skills.includes(s) ? 'bg-brand-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'}`}>{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium text-surface-600">Hourly Rate</label>
                <div className="flex gap-2">
                  <input type="number" value={filters.min_rate} onChange={(e) => setFilters({ ...filters, min_rate: e.target.value })} placeholder="Min" className="w-full rounded-lg border border-surface-200 px-2 py-1.5 text-sm" />
                  <input type="number" value={filters.max_rate} onChange={(e) => setFilters({ ...filters, max_rate: e.target.value })} placeholder="Max" className="w-full rounded-lg border border-surface-200 px-2 py-1.5 text-sm" />
                </div>
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium text-surface-600">Min Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(r => (
                    <button key={r} onClick={() => setFilters({ ...filters, min_rating: filters.min_rating === r ? 0 : r })}
                      className={`rounded-lg px-2 py-1 text-sm transition-all ${filters.min_rating >= r ? 'bg-amber-100 text-amber-700' : 'bg-surface-100 text-surface-400'}`}>{r}★</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium text-surface-600">Location</label>
                <input type="text" value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} placeholder="City or country" className="w-full rounded-lg border border-surface-200 px-2 py-1.5 text-sm" />
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={clearFilters}>Clear All</Button>
              <Button size="sm" onClick={applyFilters}>Apply Filters</Button>
            </div>
          </Card>
        )}

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">{[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}</div>
        ) : freelancers.length === 0 ? (
          <EmptyState icon={Users} title="No freelancers found" description="Try adjusting your search or filters." actionLabel="Clear Filters" onAction={clearFilters} />
        ) : (
          <>
            <p className="mb-4 text-sm text-surface-500">{pagination.total} freelancer{pagination.total !== 1 ? 's' : ''} found</p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {freelancers.map(f => (
                <Card key={f.id} className="transition-all hover:shadow-md hover:border-brand-200">
                  <div className="flex items-start gap-3 mb-3">
                    <Avatar src={f.avatar_url} name={f.full_name} size="lg" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-surface-900 truncate">{f.full_name}</h3>
                      <p className="text-xs text-surface-500 truncate">{f.bio?.split('\n')[0]?.substring(0, 60) || 'No bio'}</p>
                      {f.avg_rating > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          <StarRating rating={f.avg_rating} />
                          <span className="text-xs text-surface-400">({f.total_reviews || 0})</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {(f.skills || []).slice(0, 4).map(s => <Badge key={s} variant="neutral">{s}</Badge>)}
                    {(f.skills || []).length > 4 && <Badge variant="neutral">+{f.skills.length - 4}</Badge>}
                  </div>
                  <div className="flex items-center justify-between text-sm mb-3">
                    {f.hourly_rate && <span className="font-mono font-semibold text-brand-600">${f.hourly_rate}/hr</span>}
                    <span className="text-xs text-surface-400">{f.completed_projects || 0} projects</span>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" className="flex-1" onClick={() => navigate(`/profile/${f.id}`)}>View Profile</Button>
                    <Button size="sm" className="flex-1" onClick={() => toast.success('Invitation sent!')}>Invite</Button>
                  </div>
                </Card>
              ))}
            </div>
            <div className="mt-6">
              <Pagination currentPage={pagination.page} totalPages={pagination.total_pages} onPageChange={(p) => fetchFreelancers(p)} />
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
