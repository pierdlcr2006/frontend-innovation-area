import { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { getParticipantScope, getUserProfile, isPlatformAdmin, type ParticipantScope, type UserProfile } from '@shared/roles';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

interface RoleGuardProps {
  allowedProfiles: UserProfile[];
  children: ReactNode;
  platformAdminOnly?: boolean;
  participantScopes?: readonly ParticipantScope[];
}

export function RoleGuard({ allowedProfiles, children, platformAdminOnly, participantScopes = ['student'] }: RoleGuardProps) {
  const roles = useAuthStore((state) => state.session?.user.roles ?? []);
  const profile = getUserProfile(roles);

  if (!allowedProfiles.includes(profile)
    || (platformAdminOnly && !isPlatformAdmin(roles))
    || (profile === 'participant' && !participantScopes.includes(getParticipantScope(roles)))) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
