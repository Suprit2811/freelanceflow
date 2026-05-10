import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import StepIndicator from '../../components/ui/StepIndicator';
import Badge from '../../components/ui/Badge';
import { projectAPI } from '../../api/services';
import toast from 'react-hot-toast';
import { X, CheckCircle, PartyPopper } from 'lucide-react';

const categories = [
  { value: 'web_development', label: '🌐 Web Development' },
  { value: 'mobile_development', label: '📱 Mobile Development' },
  { value: 'design', label: '🎨 Design' },
  { value: 'writing', label: '✍️ Writing' },
  { value: 'marketing', label: '📈 Marketing' },
  { value: 'data_science', label: '📊 Data Science' },
  { value: 'other', label: '📦 Other' },
];

const skillSuggestions = ['React', 'Node.js', 'Python', 'JavaScript', 'TypeScript', 'CSS', 'HTML', 'Vue.js', 'Angular', 'Django', 'Express', 'MongoDB', 'PostgreSQL', 'AWS', 'Docker', 'Figma', 'UI/UX', 'SEO', 'Copywriting', 'Mobile'];

export default function PostProject() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [createdId, setCreatedId] = useState(null);
  const [errors, setErrors] = useState({});
  const [skillInput, setSkillInput] = useState('');

  const [form, setForm] = useState({
    title: '', category: '', description: '', required_skills: [], experience_level: 'intermediate',
    budget_type: 'fixed', budget_min: '', budget_max: '', deadline: '',
  });

  const updateForm = (field, value) => { setForm(prev => ({ ...prev, [field]: value })); setErrors(prev => ({ ...prev, [field]: '' })); };

  const addSkill = (skill) => {
    const s = skill.trim();
    if (s && form.required_skills.length < 10 && !form.required_skills.includes(s)) {
      updateForm('required_skills', [...form.required_skills, s]);
    }
    setSkillInput('');
  };

  const removeSkill = (skill) => updateForm('required_skills', form.required_skills.filter(s => s !== skill));

  const validateStep = (stepNum) => {
    const errs = {};
    if (stepNum === 0) {
      if (form.title.length < 10) errs.title = 'Title must be at least 10 characters';
      if (!form.category) errs.category = 'Category is required';
      if (form.description.length < 100) errs.description = 'Description must be at least 100 characters';
    } else if (stepNum === 1) {
      if (!form.budget_min || parseFloat(form.budget_min) < 1) errs.budget_min = 'Minimum budget is required';
      if (!form.budget_max || parseFloat(form.budget_max) < 1) errs.budget_max = 'Maximum budget is required';
      if (form.budget_min && form.budget_max && parseFloat(form.budget_max) <= parseFloat(form.budget_min)) errs.budget_max = 'Max must be greater than min';
      if (!form.deadline) errs.deadline = 'Deadline is required';
      else {
        const minDate = new Date(); minDate.setDate(minDate.getDate() + 3);
        if (new Date(form.deadline) < minDate) errs.deadline = 'Deadline must be at least 3 days from today';
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const nextStep = () => { if (validateStep(step)) setStep(step + 1); };
  const prevStep = () => setStep(step - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { data } = await projectAPI.create({
        ...form, budget_min: parseFloat(form.budget_min), budget_max: parseFloat(form.budget_max),
      });
      setCreatedId(data.data.project.id);
      setSuccess(true);
      toast.success('Project posted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    } finally { setLoading(false); }
  };

  if (success) {
    return (
      <DashboardLayout title="Project Posted!">
        <div className="flex min-h-[60vh] items-center justify-center">
          <Card className="max-w-md text-center">
            <div className="mb-4 text-6xl">🎉</div>
            <h2 className="mb-2 text-2xl font-bold text-surface-900">Project Posted Successfully!</h2>
            <p className="mb-6 text-surface-500">Your project is now live. Freelancers will start bidding soon.</p>
            <div className="flex flex-col gap-3">
              <Button onClick={() => navigate(`/projects/${createdId}/bids`)}>View Project</Button>
              <Button variant="secondary" onClick={() => navigate('/projects')}>My Projects</Button>
            </div>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Post a Project">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8"><StepIndicator steps={['Project Basics', 'Budget & Timeline', 'Review & Submit']} currentStep={step} /></div>

        {/* Step 1 */}
        {step === 0 && (
          <Card>
            <h2 className="mb-6 text-xl font-bold text-surface-900">Project Basics</h2>
            <div className="space-y-5">
              <Input label="Project Title" value={form.title} onChange={(e) => updateForm('title', e.target.value)} error={errors.title} placeholder="e.g. Build a React Dashboard App" />
              <Select label="Category" value={form.category} onChange={(e) => updateForm('category', e.target.value)} error={errors.category} options={categories} placeholder="Select a category" />
              <Textarea label="Description" value={form.description} onChange={(e) => updateForm('description', e.target.value)} error={errors.description} maxLength={5000} placeholder="Describe your project in detail (min 100 characters)..." />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-surface-700">Required Skills (max 10)</label>
                <div className="mb-2 flex flex-wrap gap-2">
                  {form.required_skills.map(s => (
                    <span key={s} className="flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700">
                      {s} <button onClick={() => removeSkill(s)}><X className="h-3 w-3" /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input type="text" value={skillInput} onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput); } }}
                    className="input-field flex-1" placeholder="Type a skill and press Enter" />
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {skillSuggestions.filter(s => !form.required_skills.includes(s)).slice(0, 8).map(s => (
                    <button key={s} onClick={() => addSkill(s)} className="rounded-full border border-surface-200 px-2.5 py-1 text-xs text-surface-500 transition-colors hover:bg-surface-100">{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-surface-700">Experience Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {['beginner', 'intermediate', 'expert'].map(level => (
                    <button key={level} onClick={() => updateForm('experience_level', level)}
                      className={`rounded-xl border-2 p-4 text-center transition-all ${form.experience_level === level ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-surface-200 text-surface-600 hover:border-surface-300'}`}>
                      <p className="text-sm font-semibold capitalize">{level}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-8 flex justify-end"><Button onClick={nextStep}>Next Step</Button></div>
          </Card>
        )}

        {/* Step 2 */}
        {step === 1 && (
          <Card>
            <h2 className="mb-6 text-xl font-bold text-surface-900">Budget & Timeline</h2>
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-surface-700">Budget Type</label>
                <div className="flex gap-3">
                  {[{ v: 'fixed', l: 'Fixed Price' }, { v: 'hourly', l: 'Hourly Rate' }].map(opt => (
                    <button key={opt.v} onClick={() => updateForm('budget_type', opt.v)}
                      className={`flex-1 rounded-xl border-2 p-4 text-center transition-all ${form.budget_type === opt.v ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-surface-200 text-surface-600 hover:border-surface-300'}`}>
                      <p className="text-sm font-semibold">{opt.l}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Minimum Budget ($)" type="number" value={form.budget_min} onChange={(e) => updateForm('budget_min', e.target.value)} error={errors.budget_min} placeholder="500" />
                <Input label="Maximum Budget ($)" type="number" value={form.budget_max} onChange={(e) => updateForm('budget_max', e.target.value)} error={errors.budget_max} placeholder="2000" />
              </div>
              <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => updateForm('deadline', e.target.value)} error={errors.deadline} />
              {form.budget_min && form.budget_max && form.deadline && (
                <Card className="bg-surface-50 border-surface-200">
                  <h4 className="mb-2 text-sm font-bold text-surface-700">Preview</h4>
                  <p className="text-sm text-surface-600">{form.budget_type === 'fixed' ? 'Fixed' : 'Hourly'}: ${form.budget_min} - ${form.budget_max}</p>
                  <p className="text-sm text-surface-600">Deadline: {new Date(form.deadline).toLocaleDateString()}</p>
                </Card>
              )}
            </div>
            <div className="mt-8 flex justify-between">
              <Button variant="ghost" onClick={prevStep}>Back</Button>
              <Button onClick={nextStep}>Next Step</Button>
            </div>
          </Card>
        )}

        {/* Step 3 - Review */}
        {step === 2 && (
          <Card>
            <h2 className="mb-6 text-xl font-bold text-surface-900">Review & Submit</h2>
            <div className="space-y-4">
              <div className="rounded-xl bg-surface-50 p-4">
                <div className="mb-1 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-surface-700">Project Basics</h4>
                  <button onClick={() => setStep(0)} className="text-xs font-medium text-brand-600 hover:text-brand-700">Edit</button>
                </div>
                <p className="text-base font-semibold text-surface-900">{form.title}</p>
                <Badge variant="brand" className="mt-1">{form.category?.replace('_', ' ')}</Badge>
                <p className="mt-2 text-sm text-surface-600 line-clamp-3">{form.description}</p>
                <div className="mt-2 flex flex-wrap gap-1">{form.required_skills.map(s => <Badge key={s}>{s}</Badge>)}</div>
                <p className="mt-1 text-xs text-surface-400 capitalize">Experience: {form.experience_level}</p>
              </div>
              <div className="rounded-xl bg-surface-50 p-4">
                <div className="mb-1 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-surface-700">Budget & Timeline</h4>
                  <button onClick={() => setStep(1)} className="text-xs font-medium text-brand-600 hover:text-brand-700">Edit</button>
                </div>
                <p className="text-sm text-surface-600">{form.budget_type === 'fixed' ? 'Fixed Price' : 'Hourly Rate'}: ${form.budget_min} - ${form.budget_max}</p>
                <p className="text-sm text-surface-600">Deadline: {new Date(form.deadline).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="mt-8 flex justify-between">
              <Button variant="ghost" onClick={prevStep}>Back</Button>
              <Button onClick={handleSubmit} loading={loading} icon={CheckCircle}>Post Project</Button>
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
