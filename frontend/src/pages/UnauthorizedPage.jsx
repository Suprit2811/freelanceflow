import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import { ShieldOff } from 'lucide-react';

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-50 p-4">
      <div className="text-center animate-fade-in-up">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-red-100">
          <ShieldOff className="h-12 w-12 text-red-500" />
        </div>
        <h1 className="mb-2 text-4xl font-bold text-surface-900">403</h1>
        <h2 className="mb-4 text-xl font-semibold text-surface-700">Access Denied</h2>
        <p className="mb-8 text-surface-500">You don't have permission to view this page.</p>
        <div className="flex justify-center gap-3">
          <Button onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
          <Button variant="ghost" onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </div>
    </div>
  );
}
