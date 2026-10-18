import { Building2, GraduationCap, UserRound } from 'lucide-react';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '../ui/Modal';
import { Avatar } from '../ui/Avatar';
import { Skeleton } from '../ui/Skeleton';
import { usePublicProfile } from '../../hooks/profile/usePublicProfile';
import { CAMPUS_OPTIONS } from '../admin/userFormConfig';

const USER_TYPE_LABEL: Record<string, string> = { STUDENT: 'Estudiante', TEACHER: 'Docente', STAFF: 'Staff', ADMIN: 'Administrador' };
const campusLabel = (code?: string | null) => CAMPUS_OPTIONS.find((o) => o.value === code)?.label ?? code ?? '—';

interface PublicProfileModalProps {
  userId: string | null;
  onOpenChange: (open: boolean) => void;
}

export function PublicProfileModal({ userId, onOpenChange }: PublicProfileModalProps) {
  const { profile, isLoading, error } = usePublicProfile(userId);
  const initials = profile ? `${profile.firstName?.[0] ?? ''}${profile.lastName?.[0] ?? ''}`.toUpperCase() : '';
  const rows = profile ? [
    { icon: <UserRound size={16} aria-hidden="true" />, label: 'Tipo', value: USER_TYPE_LABEL[profile.userType ?? ''] ?? profile.userType ?? '—' },
    { icon: <Building2 size={16} aria-hidden="true" />, label: 'Sede', value: campusLabel(profile.campusCode) },
    { icon: <GraduationCap size={16} aria-hidden="true" />, label: profile.areaCode ? 'Área' : 'Carrera', value: profile.areaCode ?? profile.careerCode ?? '—' },
  ] : [];

  return (
    <Modal open={Boolean(userId)} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[420px] p-0" data-testid="public-profile">
        <ModalHeader className="flex flex-col items-center gap-[var(--space-3)] border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-5)] pt-[var(--space-8)] text-center">
          {isLoading || !profile ? <Skeleton className="h-16 w-16 rounded-full" /> : <Avatar src={profile.photoUrl ?? undefined} fallback={initials} size="lg" />}
          <ModalTitle className="text-[length:var(--text-xl)] font-black text-[var(--text-primary)]">
            {profile?.fullName ?? (error ? 'Perfil no disponible' : 'Cargando perfil…')}
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-xs)] text-[var(--text-muted)]">
            {error ?? 'Perfil público del integrante'}
          </ModalDescription>
        </ModalHeader>
        <dl className="flex flex-col divide-y divide-[var(--border-subtle)] px-[var(--space-6)] py-[var(--space-2)]">
          {isLoading
            ? [0, 1, 2].map((i) => <div key={i} className="py-[var(--space-3)]"><Skeleton className="h-5 w-full" /></div>)
            : rows.map((row) => (
              <div key={row.label} className="flex items-center gap-[var(--space-3)] py-[var(--space-3)]">
                <span className="text-[var(--text-muted)]">{row.icon}</span>
                <dt className="w-20 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">{row.label}</dt>
                <dd className="min-w-0 flex-1 break-words text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">{row.value}</dd>
              </div>
            ))}
        </dl>
      </ModalContent>
    </Modal>
  );
}
