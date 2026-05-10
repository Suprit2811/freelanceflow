import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Pagination from '../../components/ui/Pagination';
import SkeletonCard from '../../components/ui/SkeletonCard';
import StarRating from '../../components/ui/StarRating';
import { projectAPI } from '../../api/services';
import { Search, Filter, Calendar, Users } from 'lucide-react';

const categoryOptions = [
  { value: 'web_development', label: 'Web Development' }, { value: 'mobile_development', label: 'Mobile Development' },
  { value: 'design', label: 'Design' }, { value: 'writing', label: 'Writing' },
  { value: 'marketing', label: 'Marketing' }, { value: 'data_science', label: 'Data Science' }, { value: 'other', label: 'Other' },
];

export default function BrowseProjects() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, total_pages: 1 });
  const [filters, setFilters] = useState({ search: '', category: '', experience_level: '', sort: 'newest', budget_min: '', budget_max: '' });
  const [showFilters, setShowFilters] = useState(false);

  const fetchProjects = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10, status: 'open' };
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.experience_level) params.experience_level = filters.experience_level;
      if (filters.budget_min) params.budget_min = filters.budget_min;
      if (filters.budget_max) params.budget_max = filters.budget_max;
      if (filters.sort) params.sort = filters.sort;
      const { data } = await projectAPI.getAll(params);
      setProjects(data.data.projects);
      setPagination(data.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleSearch = (e) => { e.preventDefault(); fetchProjects(); };
  const applyFilters = () => { fetchProjects(); setShowFilters(false); };

  return (
    <DashboardLayout title="Browse Projects">
      {/* Search & Filter Bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
            <input type="text" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search projects..." className="w-full rounded-xl border border-surface-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/10" />
          </div>
          <Button type="submit">Search</Button>
        </form>
        <div className="flex gap-2">
          <Button variant="outline" icon={Filter} onClick={() => setShowFilters(!showFilters)}>Filters</Button>
          <select value={filters.sort} onChange={(e) => { setFilters({ ...filters, sort: e.target.value }); setTimeout(() => fetchProjects(), 0); }}
            className="rounded-xl border border-surface-200 bg-white px-3 py-2 text-sm text-surface-600">
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="budget_high">Budget: High to Low</option>
            <option value="budget_low">Budget: Low to High</option>
            <option value="deadline_soon">Deadline Soon</option>
          </select>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <Card className="mb-6 animate-fade-in">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-surface-600">Category</label>
              <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="input-field text-sm">
                <option value="">All Categories</option>
                {categoryOptions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-surface-600">Experience Level</label>
              <select value={filters.experience_level} onChange={(e) => setFilters({ ...filters, experience_level: e.target.value })}
                className="input-field text-sm">
                <option value="">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="expert">Expert</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-surface-600">Min Budget</label>
              <input type="number" value={filters.budget_min} onChange={(e) => setFilters({ ...filters, budget_min: e.target.value })}
                placeholder="$0" className="input-field text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-surface-600">Max Budget</label>
              <input type="number" value={filters.budget_max} onChange={(e) => setFilters({ ...filters, budget_max: e.target.value })}
                placeholder="$10,000" className="input-field text-sm" />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => { setFilters({ search: '', category: '', experience_level: '', sort: 'newest', budget_min: '', budget_max: '' }); fetchProjects(); }}>Clear</Button>
            <Button size="sm" onClick={applyFilters}>Apply Filters</Button>
          </div>
        </Card>
      )}

      {/* Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2"><SkeletonCard count={6} /></div>
      ) : projects.length === 0 ? (
        <div className="py-16 text-center"><p className="text-lg font-semibold text-surface-500">No projects found</p><p className="text-sm text-surface-400">Try adjusting your filters</p></div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {projects.map(p => (
              <Card key={p.id} hover>
                <div className="mb-2 flex items-start justify-between">
                  <Badge variant="brand">{p.category?.replace('_', ' ')}</Badge>
                  <span className="text-xs font-medium capitalize text-surface-400">{p.experience_level}</span>
                </div>
                <h3 className="mb-2 text-base font-bold text-surface-900">{p.title}</h3>
                <p className="mb-3 line-clamp-2 text-sm text-surface-500">{p.description}</p>
                {p.required_skills?.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1">
                    {p.required_skills.slice(0, 5).map(s => <Badge key={s} variant="neutral">{s}</Badge>)}
                    {p.required_skills.length > 5 && <Badge variant="neutral">+{p.required_skills.length - 5}</Badge>}
                  </div>
                )}
                <div className="mb-3 flex flex-wrap items-center gap-3 text-sm text-surface-500">
                  <span className="font-semibold text-surface-700">${Number(p.budget_min).toLocaleString()} - ${Number(p.budget_max).toLocaleString()}</span>
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {p.bid_count} bids</span>
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {p.days_remaining > 0 ? `${p.days_remaining}d left` : 'Expired'}</span>
                </div>
                {p.client && (
                  <div className="mb-3 flex items-center gap-2">
                    <span className="text-xs text-surface-400">by {p.client.full_name}</span>
                    {p.client.avg_rating && <StarRating rating={p.client.avg_rating} />}
                  </div>
                )}
                <Button size="sm" variant="secondary" onClick={() => navigate(`/projects/${p.id}`)}>View Details</Button>
              </Card>
            ))}
          </div>
          <div className="mt-6">
            <Pagination currentPage={pagination.page} totalPages={pagination.total_pages} onPageChange={(p) => fetchProjects(p)} />
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
