import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Mail,
  Lock,
  Zap,
  ArrowRight,
  User,
  Briefcase,
  ShieldCheck,
} from 'lucide-react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const demoAccounts = [
  {
    label: 'Client Demo',
    email: 'client@demo.com',
    password: 'Demo@123',
    icon: Briefcase,
    color: 'from-blue-500 to-indigo-600',
  },
  {
    label: 'Freelancer Demo',
    email: 'freelancer@demo.com',
    password: 'Demo@123',
    icon: User,
    color: 'from-purple-500 to-pink-600',
  },
  {
    label: 'Admin Demo',
    email: 'admin@demo.com',
    password: 'Demo@123',
    icon: ShieldCheck,
    color: 'from-emerald-500 to-teal-600',
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(null);

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm();

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      await login(formData.email, formData.password);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (account, index) => {
    setDemoLoading(index);
    try {
      await login(account.email, account.password);
      toast.success(`Logged in as ${account.label}`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Demo login failed');
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-accent-50" />
        <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-brand-200/20 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-accent-200/20 blur-3xl" />
      </div>

      <div className="w-full max-w-md animate-fade-in-up">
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
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-surface-500">
            Sign in to your account to continue
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-3xl border border-surface-200/60 bg-white p-8 shadow-card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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

            <Input
              label="Password"
              type="password"
              icon={Lock}
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
              })}
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-surface-600">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-surface-300 text-brand-600 focus:ring-brand-500"
                />
                Remember me
              </label>
              <button
                type="button"
                className="text-sm font-medium text-brand-600 transition-colors hover:text-brand-700"
              >
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={loading}
              className="w-full"
            >
              Sign In
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-surface-200" />
            <span className="text-xs font-medium text-surface-400">
              or try a demo
            </span>
            <div className="h-px flex-1 bg-surface-200" />
          </div>

          {/* Demo accounts */}
          <div className="grid grid-cols-3 gap-2">
            {demoAccounts.map((account, i) => (
              <button
                key={account.label}
                onClick={() => handleDemoLogin(account, i)}
                disabled={demoLoading !== null}
                className="group flex flex-col items-center gap-2 rounded-xl border-2 border-surface-100 p-3 transition-all duration-200 hover:border-brand-200 hover:bg-brand-50/50 disabled:opacity-50"
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${account.color} shadow-md transition-transform group-hover:scale-110`}
                >
                  <account.icon className="h-4 w-4 text-white" />
                </div>
                <span className="text-xs font-semibold text-surface-700">
                  {demoLoading === i ? 'Loading...' : account.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Register link */}
        <p className="mt-6 text-center text-sm text-surface-500">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-brand-600 transition-colors hover:text-brand-700"
          >
            Create one for free
          </Link>
        </p>
      </div>
    </div>
  );
}
