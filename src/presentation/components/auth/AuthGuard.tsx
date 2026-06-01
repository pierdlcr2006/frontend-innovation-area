import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

export function AuthGuard() {
  const location = useLocation();
  const session = useAuthStore((state) => state.session);
  const isAccessTokenExpired = useAuthStore((state) => state.isAccessTokenExpired);

  if (!session || isAccessTokenExpired()) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  return <Outlet />;
}
