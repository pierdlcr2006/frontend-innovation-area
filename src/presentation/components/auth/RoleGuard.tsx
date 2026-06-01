import { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { getUserProfile, type UserProfile } from '@shared/roles';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

interface RoleGuardProps {
  allowedProfiles: UserProfile[];
  children: ReactNode;
}

export function RoleGuard({ allowedProfiles, children }: RoleGuardProps) {
  const roles = useAuthStore((state) => state.session?.user.roles ?? []);
  const profile = getUserProfile(roles);

  if (!allowedProfiles.includes(profile)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
