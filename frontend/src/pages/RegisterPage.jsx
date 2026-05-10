import { useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Zap,
  Briefcase,
  Code2,
  ArrowRight,
  ArrowLeft,
  Mail,
  Lock,
  User as UserIcon,
  MapPin,
  DollarSign,
  Check,
  X,
} from 'lucide-react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const SKILL_OPTIONS = [
  'JavaScript', 'React', 'Python', 'Node.js', 'Figma',
  'TypeScript', 'Vue.js', 'Angular', 'Django', 'Ruby on Rails',
  'PostgreSQL', 'MongoDB', 'AWS', 'Docker', 'GraphQL',
  'Swift', 'Kotlin', 'Flutter', 'PHP', 'Laravel',
];

function PasswordStrength({ password }) {
  const strength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: '' };
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;

    const levels = [
      { label: '', color: '' },
      { label: 'Very Weak', color: 'bg-red-500' },
      { label: 'Weak', color: 'bg-orange-500' },
      { label: 'Fair', color: 'bg-yellow-500' },
      { label: 'Strong', color: 'bg-emerald-500' },
      { label: 'Very Strong', color: 'bg-green-500' },
    ];
    return { score, ...levels[score] };
  }, [password]);

  if (!password) return null;

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i <= strength.score ? strength.color : 'bg-surface-200'
            }`}
          />
        ))}
      </div>
      <p
        className={`text-xs font-medium ${
          strength.score <= 2
            ? 'text-red-500'
            : strength.score <= 3
            ? 'text-yellow-600'
            : 'text-emerald-600'
        }`}
      >
        {strength.label}
      </p>
    </div>
  );
}

function RoleCard({ role, icon: Icon, title, description, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative w-full rounded-2xl border-2 p-6 text-left transition-all duration-300 ${
        selected
          ? 'border-brand-500 bg-brand-50 shadow-glow'
          : 'border-surface-200 bg-white hover:border-brand-200 hover:shadow-card'
      }`}
    >
      {selected && (
        <div className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600">
          <Check className="h-3.5 w-3.5 text-white" />
        </div>
      )}
      <div
        className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${
          selected
            ? 'bg-brand-600 shadow-lg'
            : 'bg-surface-100'
        }`}
      >
        <Icon
          className={`h-7 w-7 ${selected ? 'text-white' : 'text-surface-600'}`}
        />
      </div>
      <h3 className="mb-1.5 text-lg font-bold text-surface-900">{title}</h3>
      <p className="text-sm text-surface-500">{description}</p>
    </button>
  );
}

function SkillChips({ selectedSkills, onChange }) {
  const toggleSkill = (skill) => {
    if (selectedSkills.includes(skill)) {
      onChange(selectedSkills.filter((s) => s !== skill));
    } else {
      onChange([...selectedSkills, skill]);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-surface-700">
        Skills <span className="text-surface-400">(select your expertise)</span>
      </label>
      <div className="flex flex-wrap gap-2">
        {SKILL_OPTIONS.map((skill) => {
          const isSelected = selectedSkills.includes(skill);
          return (
            <button
              key={skill}
              type="button"
              onClick={() => toggleSkill(skill)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                isSelected
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'border border-surface-200 bg-white text-surface-600 hover:border-brand-300 hover:text-brand-700'
              }`}
            >
              {skill}
              {isSelected && <X className="h-3 w-3" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState([]);

  const initialRole = searchParams.get('role') || '';

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    trigger,
    setValue,
    getValues,
  } = useForm({
    defaultValues: {
      role: initialRole === 'client' || initialRole === 'freelancer' ? initialRole : '',
      full_name: '',
      email: '',
      password: '',
      confirmPassword: '',
      bio: '',
      hourly_rate: '',
      location: '',
    },
  });

  const password = watch('password');
  const role = watch('role');

  // Set role from URL param & auto-advance
  useState(() => {
    if (initialRole === 'client' || initialRole === 'freelancer') {
      setValue('role', initialRole);
      setStep(2);
    }
  });

  const totalSteps = 3;

  const nextStep = async () => {
    if (step === 1) {
      if (!role) {
        toast.error('Please select a role');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      const valid = await trigger(['full_name', 'email', 'password', 'confirmPassword']);
      if (valid) setStep(3);
    }
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      const payload = {
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        bio: formData.bio || undefined,
        location: formData.location || undefined,
      };

      if (formData.role === 'freelancer') {
        payload.skills = selectedSkills;
        payload.hourly_rate = formData.hourly_rate
          ? parseFloat(formData.hourly_rate)
          : undefined;
      }

      await registerUser(payload);
      toast.success('Account created successfully!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      const validationErrors = err.response?.data?.errors;
      if (validationErrors?.length) {
        validationErrors.forEach((e) => toast.error(e.message));
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-50 via-white to-brand-50" />
        <div className="absolute right-1/4 top-1/4 h-96 w-96 rounded-full bg-brand-200/20 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 h-96 w-96 rounded-full bg-accent-200/20 blur-3xl" />
      </div>

      <div className="w-full max-w-lg animate-fade-in-up">
        {/* Header */}
        <div className="mb-8 text-center">
          <Link to="/" className="mb-6 inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-hero-gradient shadow-glow">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-surface-900">
              Freelance<span className="gradient-text">Flow</span>
            </span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-surface-900">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-surface-500">
            Join thousands of professionals on FreelanceFlow
          </p>
        </div>

        {/* Progress indicator */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-all duration-300 ${
                  s < step
                    ? 'bg-brand-600 text-white'
                    : s === step
                    ? 'bg-brand-600 text-white shadow-glow'
                    : 'bg-surface-200 text-surface-500'
                }`}
              >
                {s < step ? <Check className="h-4 w-4" /> : s}
              </div>
              {s < totalSteps && (
                <div
                  className={`h-0.5 w-12 rounded-full transition-all duration-300 ${
                    s < step ? 'bg-brand-600' : 'bg-surface-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div className="rounded-3xl border border-surface-200/60 bg-white p-8 shadow-card">
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Step 1: Role Selection */}
            {step === 1 && (
              <div className="animate-fade-in space-y-4">
                <h2 className="mb-6 text-center text-lg font-bold text-surface-900">
                  I want to...
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <RoleCard
                    role="client"
                    icon={Briefcase}
                    title="Hire Talent"
                    description="Post projects and find skilled freelancers for your needs"
                    selected={role === 'client'}
                    onClick={() => setValue('role', 'client')}
                  />
                  <RoleCard
                    role="freelancer"
                    icon={Code2}
                    title="Find Work"
                    description="Browse projects and offer your expertise to clients"
                    selected={role === 'freelancer'}
                    onClick={() => setValue('role', 'freelancer')}
                  />
                </div>
                <Button
                  onClick={nextStep}
                  variant="primary"
                  className="mt-6 w-full"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Step 2: Basic Info */}
            {step === 2 && (
              <div className="animate-fade-in space-y-5">
                <h2 className="mb-6 text-center text-lg font-bold text-surface-900">
                  Your details
                </h2>
                <Input
                  label="Full name"
                  icon={UserIcon}
                  placeholder="John Doe"
                  error={errors.full_name?.message}
                  {...register('full_name', {
                    required: 'Full name is required',
                    minLength: { value: 2, message: 'At least 2 characters' },
                    maxLength: { value: 100, message: 'Max 100 characters' },
                  })}
                />
                <Input
                  label="Email address"
                  type="email"
                  icon={Mail}
                  placeholder="you@example.com"
                  error={errors.email?.message}
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email',
                    },
                  })}
                />
                <div>
                  <Input
                    label="Password"
                    type="password"
                    icon={Lock}
                    placeholder="Min 8 characters"
                    error={errors.password?.message}
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 8,
                        message: 'At least 8 characters',
                      },
                      pattern: {
                        value: /^(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])/,
                        message:
                          'Must contain a number and special character',
                      },
                    })}
                  />
                  <PasswordStrength password={password} />
                </div>
                <Input
                  label="Confirm password"
                  type="password"
                  icon={Lock}
                  placeholder="Re-enter password"
                  error={errors.confirmPassword?.message}
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (val) =>
                      val === password || 'Passwords do not match',
                  })}
                />
                <div className="flex gap-3 pt-2">
                  <Button onClick={prevStep} variant="secondary" className="flex-1">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button onClick={nextStep} variant="primary" className="flex-1">
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Role-specific */}
            {step === 3 && (
              <div className="animate-fade-in space-y-5">
                <h2 className="mb-6 text-center text-lg font-bold text-surface-900">
                  {role === 'freelancer' ? 'Your expertise' : 'Almost there'}
                </h2>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-surface-700">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    placeholder={
                      role === 'freelancer'
                        ? 'Tell clients about your experience and expertise...'
                        : 'Tell freelancers about your company and projects...'
                    }
                    className="input-field resize-none"
                    {...register('bio', {
                      maxLength: {
                        value: 1000,
                        message: 'Max 1000 characters',
                      },
                    })}
                  />
                  {errors.bio && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.bio.message}
                    </p>
                  )}
                </div>

                <Input
                  label="Location"
                  icon={MapPin}
                  placeholder="San Francisco, CA"
                  error={errors.location?.message}
                  {...register('location')}
                />

                {role === 'freelancer' && (
                  <>
                    <SkillChips
                      selectedSkills={selectedSkills}
                      onChange={setSelectedSkills}
                    />
                    <Input
                      label="Hourly rate (USD)"
                      type="number"
                      icon={DollarSign}
                      placeholder="85"
                      error={errors.hourly_rate?.message}
                      {...register('hourly_rate', {
                        min: { value: 1, message: 'Must be at least $1' },
                      })}
                    />
                  </>
                )}

                <div className="flex gap-3 pt-2">
                  <Button onClick={prevStep} variant="secondary" className="flex-1">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    loading={loading}
                    className="flex-1"
                  >
                    Create Account
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Login link */}
        <p className="mt-6 text-center text-sm text-surface-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-600 transition-colors hover:text-brand-700"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
