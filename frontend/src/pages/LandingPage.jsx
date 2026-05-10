import { Link } from 'react-router-dom';
import {
  Zap,
  Users,
  FolderKanban,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Star,
  Shield,
  Clock,
} from 'lucide-react';
import Button from '../components/ui/Button';

const features = [
  {
    icon: FolderKanban,
    title: 'Post Projects',
    description:
      'Describe your project, set a budget, and get matched with skilled freelancers ready to bring your vision to life.',
    color: 'from-blue-500 to-indigo-600',
    bgColor: 'bg-blue-50',
  },
  {
    icon: Users,
    title: 'Find Talent',
    description:
      'Browse profiles of verified freelancers, review portfolios, and hire the perfect match for your project needs.',
    color: 'from-purple-500 to-pink-600',
    bgColor: 'bg-purple-50',
  },
  {
    icon: BarChart3,
    title: 'Track Progress',
    description:
      'Manage tasks, milestones, and deadlines with built-in project management tools that keep everyone aligned.',
    color: 'from-emerald-500 to-teal-600',
    bgColor: 'bg-emerald-50',
  },
];

const stats = [
  { value: '10,000+', label: 'Freelancers', icon: Users },
  { value: '5,000+', label: 'Projects', icon: FolderKanban },
  { value: '98%', label: 'Satisfaction', icon: Star },
  { value: '24/7', label: 'Support', icon: Shield },
];

const steps = [
  {
    step: '01',
    title: 'Create Your Account',
    description: 'Sign up as a client or freelancer in under 2 minutes. Set up your profile and preferences.',
  },
  {
    step: '02',
    title: 'Post or Discover',
    description: 'Clients post projects with detailed briefs. Freelancers browse and bid on matching opportunities.',
  },
  {
    step: '03',
    title: 'Collaborate & Deliver',
    description: 'Work together using built-in tools. Track tasks, share files, and communicate seamlessly.',
  },
];

export default function LandingPage() {
  return (
    <div className="overflow-hidden">
      {/* ── Hero Section ── */}
      <section className="relative bg-hero-gradient pb-20 pt-16 sm:pb-28 sm:pt-24">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 -top-40 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-purple-300/20 blur-3xl" />
          <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-300/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            {/* Badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium text-white/90 backdrop-blur-sm">
              <Zap className="h-3.5 w-3.5" />
              The #1 Freelancer Marketplace
            </div>

            <h1 className="mb-6 text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
              Connect.{' '}
              <span className="relative">
                Build.
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 200 12"
                  fill="none"
                >
                  <path
                    d="M2 8C40 2 80 2 100 6C120 10 160 4 198 8"
                    stroke="rgba(255,255,255,0.4)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{' '}
              <span className="text-yellow-300">Grow.</span>
            </h1>

            <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-indigo-100 sm:text-xl">
              The modern marketplace where top freelancers and ambitious clients
              come together to create extraordinary digital products.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link to="/register?role=client">
                <button className="group inline-flex items-center gap-2.5 rounded-2xl bg-white px-8 py-4 text-base font-bold text-brand-700 shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl">
                  Get Started as Client
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </button>
              </Link>
              <Link to="/register?role=freelancer">
                <button className="group inline-flex items-center gap-2.5 rounded-2xl border-2 border-white/30 bg-white/10 px-8 py-4 text-base font-bold text-white shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-white/50 hover:bg-white/20">
                  Join as Freelancer
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </button>
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-indigo-200">
              {['No credit card required', 'Free to get started', 'Cancel anytime'].map(
                (text) => (
                  <div key={text} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    {text}
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section className="relative -mt-10 z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="glass rounded-3xl p-2 shadow-xl">
          <div className="grid grid-cols-2 gap-1 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center gap-1 rounded-2xl py-6 transition-colors hover:bg-brand-50/50"
              >
                <stat.icon className="mb-1 h-5 w-5 text-brand-500" />
                <span className="text-2xl font-black text-surface-900 sm:text-3xl">
                  {stat.value}
                </span>
                <span className="text-sm font-medium text-surface-500">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="mb-3 inline-block text-sm font-bold uppercase tracking-widest text-brand-600">
              Why FreelanceFlow
            </span>
            <h2 className="mb-4 text-3xl font-bold text-surface-900 sm:text-4xl">
              Everything you need to{' '}
              <span className="gradient-text">succeed</span>
            </h2>
            <p className="text-lg text-surface-500">
              From project posting to final delivery, we provide the tools and
              community to make freelancing seamless.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {features.map((feature, i) => (
              <div
                key={feature.title}
                className="group card cursor-default"
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <div
                  className={`mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color} shadow-lg transition-transform duration-300 group-hover:scale-110`}
                >
                  <feature.icon className="h-7 w-7 text-white" />
                </div>
                <h3 className="mb-3 text-xl font-bold text-surface-900">
                  {feature.title}
                </h3>
                <p className="leading-relaxed text-surface-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="bg-surface-50 py-24" id="how-it-works">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="mb-3 inline-block text-sm font-bold uppercase tracking-widest text-brand-600">
              How It Works
            </span>
            <h2 className="mb-4 text-3xl font-bold text-surface-900 sm:text-4xl">
              Get started in{' '}
              <span className="gradient-text">3 simple steps</span>
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <div key={step.step} className="relative text-center">
                {i < steps.length - 1 && (
                  <div className="absolute right-0 top-12 hidden h-0.5 w-full translate-x-1/2 bg-gradient-to-r from-brand-300 to-transparent md:block" />
                )}
                <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
                  <div className="absolute inset-0 rounded-3xl bg-brand-100 transition-transform group-hover:scale-110" />
                  <span className="relative text-3xl font-black text-brand-600">
                    {step.step}
                  </span>
                </div>
                <h3 className="mb-3 text-lg font-bold text-surface-900">
                  {step.title}
                </h3>
                <p className="mx-auto max-w-xs text-sm leading-relaxed text-surface-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section className="relative bg-hero-gradient py-24">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-purple-300/20 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-6 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Ready to transform the way you work?
          </h2>
          <p className="mb-10 text-lg text-indigo-100">
            Join thousands of professionals already using FreelanceFlow to
            connect, collaborate, and create amazing things.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link to="/register">
              <button className="group inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-bold text-brand-700 shadow-xl transition-all duration-300 hover:scale-105">
                Start For Free
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </button>
            </Link>
            <div className="flex items-center gap-2 text-sm text-indigo-200">
              <Clock className="h-4 w-4" />
              Takes less than 2 minutes
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
