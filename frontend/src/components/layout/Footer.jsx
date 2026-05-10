import { Link } from 'react-router-dom';
import { Zap, Globe, MessageCircle, ExternalLink } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    {
      title: 'Platform',
      links: [
        { label: 'Browse Projects', to: '/projects' },
        { label: 'Find Freelancers', to: '/freelancers' },
        { label: 'How It Works', to: '/#how-it-works' },
        { label: 'Pricing', to: '/pricing' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', to: '/about' },
        { label: 'Careers', to: '/careers' },
        { label: 'Blog', to: '/blog' },
        { label: 'Press', to: '/press' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Help Center', to: '/help' },
        { label: 'Contact Us', to: '/contact' },
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Terms of Service', to: '/terms' },
      ],
    },
  ];

  return (
    <footer className="border-t border-surface-200 bg-surface-950 text-surface-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-hero-gradient">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                Freelance<span className="text-brand-400">Flow</span>
              </span>
            </Link>
            <p className="mb-6 max-w-sm text-sm leading-relaxed text-surface-400">
              The modern freelancer marketplace connecting top talent with
              innovative projects. Build your future, one project at a time.
            </p>
            <div className="flex gap-3">
              {[Globe, MessageCircle, ExternalLink].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-800 text-surface-400 transition-all hover:bg-brand-600 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-surface-200">
                {group.title}
              </h4>
              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-surface-400 transition-colors hover:text-brand-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-surface-800 pt-8 sm:flex-row">
          <p className="text-sm text-surface-500">
            &copy; {currentYear} FreelanceFlow. All rights reserved.
          </p>
          <p className="text-xs text-surface-600">
            Built with ❤️ for freelancers everywhere
          </p>
        </div>
      </div>
    </footer>
  );
}
