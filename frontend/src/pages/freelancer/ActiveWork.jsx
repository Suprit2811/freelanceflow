import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import ProgressBar from '../../components/ui/ProgressBar';
import StarRating from '../../components/ui/StarRating';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import SkeletonCard from '../../components/ui/SkeletonCard';
import { bidAPI, taskAPI } from '../../api/services';
import { Briefcase, Clock, DollarSign, Calendar, ArrowRight } from 'lucide-react';

function daysUntil(dateStr) {
  const diff = Math.ceil((new Date(dateStr) - Date.now()) / 86400000);
  if (diff < 0) return 'Overdue';
  if (diff === 0) return 'Due today';
  return `${diff} days left`;
}

export default function ActiveWork() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await bidAPI.getMy({ status: 'accepted', limit: 50 });
        const activeProjects = (data.data.bids || []).filter(b => b.project?.status === 'in_progress');

        const projectsWithTasks = await Promise.all(
          activeProjects.map(async (bid) => {
            try {
              const taskRes = await taskAPI.getByProject(bid.project.id);
              const tasks = taskRes.data.data.tasks || [];
              const summary = {
                total: tasks.length,
                todo: tasks.filter(t => t.status === 'todo').length,
                in_progress: tasks.filter(t => t.status === 'in_progress').length,
                in_review: tasks.filter(t => t.status === 'in_review').length,
                completed: tasks.filter(t => t.status === 'completed').length,
              };
              return { ...bid, taskSummary: summary };
            } catch { return { ...bid, taskSummary: { total: 0, todo: 0, in_progress: 0, in_review: 0, completed: 0 } }; }
          })
        );
        setProjects(projectsWithTasks);
      } catch {}
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return (
    <DashboardLayout title="Active Work">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}</div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout title="Active Work">
      <div className="animate-fade-in">
        {projects.length === 0 ? (
          <EmptyState icon={Briefcase} title="No active projects yet"
            description="Start bidding on projects! When your bids are accepted, active projects will appear here."
            actionLabel="Browse Projects" onAction={() => navigate('/browse')} />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {projects.map(item => {
              const p = item.project;
              const s = item.taskSummary;
              const deadline = p?.deadline;
              const isOverdue = deadline && new Date(deadline) < Date.now();

              return (
                <Card key={item.id} className="transition-all hover:shadow-md hover:border-brand-200">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-surface-900 truncate">{p?.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Avatar src={p?.client?.avatar_url} name={p?.client?.full_name || ''} size="sm" />
                        <span className="text-sm text-surface-600">{p?.client?.full_name}</span>
                        {p?.client?.avg_rating > 0 && <StarRating rating={p.client.avg_rating} />}
                      </div>
                    </div>
                    <Badge variant="info">{p?.category?.replace('_', ' ')}</Badge>
                  </div>

                  <div className="mb-4 flex flex-wrap gap-3 text-sm text-surface-500">
                    <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> <span className="font-mono font-semibold text-surface-800">${Number(p?.budget_min).toLocaleString()} - ${Number(p?.budget_max).toLocaleString()}</span></span>
                    <span className={`flex items-center gap-1 ${isOverdue ? 'text-red-500' : ''}`}>
                      <Calendar className="h-3.5 w-3.5" /> {deadline ? daysUntil(deadline) : 'No deadline'}
                    </span>
                  </div>

                  <ProgressBar value={s.completed} max={Math.max(s.total, 1)}
                    label={`${s.completed}/${s.total} tasks completed`} className="mb-3" />

                  <div className="mb-4 flex gap-2">
                    <div className="flex-1 rounded-lg bg-surface-50 p-2 text-center">
                      <p className="text-lg font-bold text-surface-600">{s.todo}</p>
                      <p className="text-[10px] text-surface-400">To Do</p>
                    </div>
                    <div className="flex-1 rounded-lg bg-blue-50 p-2 text-center">
                      <p className="text-lg font-bold text-blue-600">{s.in_progress}</p>
                      <p className="text-[10px] text-surface-400">In Progress</p>
                    </div>
                    <div className="flex-1 rounded-lg bg-amber-50 p-2 text-center">
                      <p className="text-lg font-bold text-amber-600">{s.in_review}</p>
                      <p className="text-[10px] text-surface-400">In Review</p>
                    </div>
                    <div className="flex-1 rounded-lg bg-emerald-50 p-2 text-center">
                      <p className="text-lg font-bold text-emerald-600">{s.completed}</p>
                      <p className="text-[10px] text-surface-400">Done</p>
                    </div>
                  </div>

                  <Button size="sm" icon={ArrowRight} className="w-full" onClick={() => navigate(`/my-work/${p?.id}/tasks`)}>
                    Open Task Board
                  </Button>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
