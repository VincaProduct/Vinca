
import { useAuth } from '@/contexts/AuthContext';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    // Booking a Compass call needs no sign-in: old links open the public page
    if (/^\/dashboard\/compass\/?$/.test(location.pathname)) {
      return <Navigate to={`/compass${location.search}`} replace />;
    }
    // After signing in, come back to the page the visitor asked for (for
    // example a blog's "Book now" link to Compass), not the default page
    localStorage.setItem('redirect_after_login', location.pathname + location.search + location.hash);
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
