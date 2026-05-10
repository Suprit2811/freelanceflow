import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import { FileQuestion } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-50 p-4">
      <div className="text-center animate-fade-in-up">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-brand-100">
          <FileQuestion className="h-12 w-12 text-brand-500" />
        </div>
        <h1 className="mb-2 text-6xl font-bold gradient-text">404</h1>
        <h2 className="mb-4 text-xl font-semibold text-surface-700">Page Not Found</h2>
        <p className="mb-8 text-surface-500">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex justify-center gap-3">
          <Button onClick={() => navigate('/')}>Go Home</Button>
          <Button variant="ghost" onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </div>
    </div>
  );
}
