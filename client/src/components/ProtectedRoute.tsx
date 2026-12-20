import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F3EF] text-[#0D0D0D]">
        <div className="rounded-2xl border border-[#0D0D0D]/20 bg-white px-6 py-4 font-mono text-xs uppercase tracking-widest">
          Verifying Session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
