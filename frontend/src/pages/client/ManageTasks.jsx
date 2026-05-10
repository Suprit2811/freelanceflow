import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import Spinner from '../../components/ui/Spinner';
import { taskAPI, projectAPI } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, Calendar, GripVertical } from 'lucide-react';

const columns = [
  { key: 'todo', label: 'To Do', bg: 'bg-surface-50' },
  { key: 'in_progress', label: 'In Progress', bg: 'bg-blue-50/50' },
  { key: 'in_review', label: 'In Review', bg: 'bg-amber-50/50' },
  { key: 'completed', label: 'Completed', bg: 'bg-emerald-50/50' },
];

const priorityColors = { low: 'neutral', medium: 'info', high: 'warning', urgent: 'error' };

export default function ManageTasks() {
  const params = useParams();
  const id = params.id || params.projectId;
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [project, setProject] = useState(null);
  const [summary, setSummary] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [addLoading, setAddLoading] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium', due_date: '' });

  const fetchTasks = async () => {
    try {
      const { data } = await taskAPI.getByProject(id);
      setTasks(data.data.tasks);
      setProject(data.data.project);
      setSummary(data.data.summary);
    } catch (err) { toast.error('Failed to load tasks'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTasks(); }, [id]);

  const handleAddTask = async () => {
    if (!newTask.title.trim()) return toast.error('Task title is required');
    setAddLoading(true);
    try {
      await taskAPI.create(id, newTask);
      toast.success('Task created');
      setShowAdd(false);
      setNewTask({ title: '', description: '', priority: 'medium', due_date: '' });
      fetchTasks();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create task'); }
    finally { setAddLoading(false); }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskAPI.updateStatus(taskId, { status: newStatus });
      toast.success('Task status updated');
      fetchTasks();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update status'); }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await taskAPI.delete(taskId);
      toast.success('Task deleted');
      fetchTasks();
    } catch (err) { toast.error('Failed to delete task'); }
  };

  const handleEditSave = async () => {
    try {
      await taskAPI.update(editTask.id, { title: editTask.title, description: editTask.description, priority: editTask.priority, due_date: editTask.due_date });
      toast.success('Task updated');
      setEditTask(null);
      fetchTasks();
    } catch (err) { toast.error('Failed to update task'); }
  };

  const isClient = user?.role === 'client';
  const getTasksByStatus = (status) => tasks.filter(t => t.status === status);

  if (loading) return <DashboardLayout title="Task Board"><div className="flex h-64 items-center justify-center"><Spinner size="lg" /></div></DashboardLayout>;

  return (
    <DashboardLayout title={`Tasks — ${project?.title || ''}`}>
      {summary.suggest_complete && (
        <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between">
          <p className="text-sm font-medium text-emerald-700">🎉 All tasks completed! Ready to mark the project as done?</p>
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={async () => {
            try { await projectAPI.complete(id); toast.success('Project completed!'); fetchTasks(); } catch (e) { toast.error('Failed'); }
          }}>Mark Complete</Button>
        </div>
      )}

      {/* Add Task Button */}
      {isClient && <div className="mb-4"><Button icon={Plus} size="sm" onClick={() => setShowAdd(true)}>Add Task</Button></div>}

      {/* Kanban Board */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map(col => (
          <div key={col.key} className={`rounded-2xl ${col.bg} border border-surface-200/40 p-4`}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-surface-700">{col.label}</h3>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface-200 text-xs font-bold text-surface-600">
                {getTasksByStatus(col.key).length}
              </span>
            </div>
            <div className="space-y-3">
              {getTasksByStatus(col.key).map(task => (
                <div key={task.id} onClick={() => setEditTask(task)}
                  className="cursor-pointer rounded-xl border border-surface-200/60 bg-white p-4 shadow-sm transition-all hover:shadow-md">
                  <div className="mb-2 flex items-start justify-between">
                    <h4 className="text-sm font-semibold text-surface-800">{task.title}</h4>
                    <Badge variant={priorityColors[task.priority]}>{task.priority}</Badge>
                  </div>
                  {task.due_date && (
                    <div className="mb-2 flex items-center gap-1 text-xs text-surface-400">
                      <Calendar className="h-3 w-3" /> {new Date(task.due_date).toLocaleDateString()}
                    </div>
                  )}
                  {task.assignee && (
                    <div className="flex items-center gap-2">
                      <Avatar src={task.assignee.avatar_url} name={task.assignee.full_name} size="sm" />
                      <span className="text-xs text-surface-500">{task.assignee.full_name}</span>
                    </div>
                  )}
                  {/* Status buttons */}
                  <div className="mt-3 flex flex-wrap gap-1">
                    {col.key === 'todo' && <button onClick={(e) => { e.stopPropagation(); handleStatusChange(task.id, 'in_progress'); }} className="rounded-lg bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-200">→ In Progress</button>}
                    {col.key === 'in_progress' && <button onClick={(e) => { e.stopPropagation(); handleStatusChange(task.id, 'in_review'); }} className="rounded-lg bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700 hover:bg-amber-200">→ In Review</button>}
                    {col.key === 'in_review' && isClient && <button onClick={(e) => { e.stopPropagation(); handleStatusChange(task.id, 'completed'); }} className="rounded-lg bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-200">✓ Complete</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add Task Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Task" size="md">
        <div className="space-y-4">
          <Input label="Title" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} placeholder="Task title" />
          <Textarea label="Description" value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} />
          <Select label="Priority" value={newTask.priority} onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
            options={[{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }, { value: 'urgent', label: 'Urgent' }]} />
          <Input label="Due Date" type="date" value={newTask.due_date} onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })} />
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleAddTask} loading={addLoading}>Create Task</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Task Modal */}
      <Modal isOpen={!!editTask} onClose={() => setEditTask(null)} title="Edit Task" size="md">
        {editTask && (
          <div className="space-y-4">
            <Input label="Title" value={editTask.title} onChange={(e) => setEditTask({ ...editTask, title: e.target.value })} />
            <Textarea label="Description" value={editTask.description || ''} onChange={(e) => setEditTask({ ...editTask, description: e.target.value })} />
            <Select label="Priority" value={editTask.priority} onChange={(e) => setEditTask({ ...editTask, priority: e.target.value })}
              options={[{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }, { value: 'urgent', label: 'Urgent' }]} />
            <Input label="Due Date" type="date" value={editTask.due_date || ''} onChange={(e) => setEditTask({ ...editTask, due_date: e.target.value })} />
            <div className="flex justify-between">
              {isClient && <Button variant="danger" size="sm" onClick={() => { handleDeleteTask(editTask.id); setEditTask(null); }}>Delete</Button>}
              <div className="flex gap-3 ml-auto">
                <Button variant="ghost" onClick={() => setEditTask(null)}>Cancel</Button>
                <Button onClick={handleEditSave}>Save Changes</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
