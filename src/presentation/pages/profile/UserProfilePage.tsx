/* src/presentation/pages/profile/UserProfilePage.tsx */
import { useEffect } from 'react';
import { GraduationCap, MapPin, Briefcase, Building } from 'lucide-react';
import { useUserProfile } from '../../hooks/profile/useUserProfile';
import { useProfileForm } from '../../hooks/profile/useProfileForm';
import { ProfileHero } from '../../components/profile/ProfileHero';
import { ProfileInfoGrid } from '../../components/profile/ProfileInfoGrid';
import { ProfilePersonalForm } from '../../components/profile/ProfilePersonalForm';
import { MfaSecurityCard } from '../../components/profile/MfaSecurityCard';
import { PageWrapper } from '../../components/layout/PageWrapper';

import { Loading } from '../../components/ui/Spinner';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { getParticipantScope, getUserProfile } from '@shared/roles';
import { Button } from '@presentation/components/ui/Button';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

const ROLE_TRANSLATIONS: Record<string, string> = {
  ADMIN: 'Administrador',
  INNOVATION_ADMIN: 'Administrador de Innovación',
  COORDINATOR: 'Coordinador',
  MENTOR: 'Mentor',
  TEACHER: 'Docente',
  STUDENT: 'Estudiante',
  STAFF: 'Administrativo',
  APPLICANT: 'Postulante',
  GUEST: 'Invitado',
};

const USER_TYPE_TRANSLATIONS: Record<string, string> = {
  STUDENT: 'Estudiante',
  TEACHER: 'Docente',
  ADMIN: 'Administrador',
  STAFF: 'Administrativo',
  COORDINATOR: 'Coordinador',
};

export function UserProfilePage() {
  const { profile, isLoading, isSaving, error, success, updateProfile, reload, clearSuccess, clearError } = useUserProfile();
  const session = useAuthStore((state) => state.session);

  const clearFeedback = () => { clearSuccess(); clearError(); };
  const { data, errors, handleChange, handleSubmit } = useProfileForm(profile, updateProfile, clearFeedback);

  useEffect(() => () => { clearSuccess(); clearError(); }, [clearSuccess, clearError]);

  if (isLoading) {
    return (
      <PageWrapper
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Mi Perfil', active: true }]}
        title="Mi Perfil"
        subtitle="Cargando tu información..."
      >
        <Loading message="Cargando información del usuario..." />
      </PageWrapper>
    );
  }

  const roles = session?.user.roles ?? [];
  const settingsAvailable = getUserProfile(roles) === 'participant' && getParticipantScope(roles) === 'student';

  const roleLabels = roles.map((r) => ROLE_TRANSLATIONS[r.toUpperCase()] || r);
  const initials = (profile?.fullName || session?.user.fullName || 'U')
    .split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');
  const isActive = profile?.status !== 'DISABLED';

  const infoItems = [
    { icon: <GraduationCap size={20} />, label: 'Tipo de usuario', value: USER_TYPE_TRANSLATIONS[data.userType] || data.userType, iconClassName: 'bg-[var(--color-brand-100)] text-[var(--color-brand-500)]' },
    { icon: <MapPin size={20} />, label: 'Sede / Campus', value: data.campusCode || 'Sin asignar', iconClassName: 'bg-[var(--color-info-bg)] text-[var(--color-info)]' },
    { icon: <Briefcase size={20} />, label: 'Carrera', value: data.careerCode || 'Sin asignar', iconClassName: 'bg-[var(--color-success-bg)] text-[var(--color-success)]' },
    { icon: <Building size={20} />, label: 'Área de Innovación', value: data.areaCode || 'Sin asignar', iconClassName: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]' },
  ];

  return (
    <PageWrapper
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Mi Perfil', active: true }]}
      title="Mi Perfil"
      subtitle={settingsAvailable ? "Administra tu información personal" : "Administra tu información personal y de seguridad"}
    >
      <div className="flex flex-col gap-6">
        {success && (
          <FeedbackAlert
            type="success"
            message="¡Tu perfil ha sido actualizado con éxito!"
            onDismiss={clearFeedback}
          />
        )}
        {error && (
          <FeedbackAlert
            type="error"
            message={error}
            onDismiss={clearFeedback}
          />
        )}

        {!profile ? <Button type="button" variant="outlined" className="self-start" onClick={() => void reload()}>Reintentar</Button> : <>
          <ProfileHero
            fullName={profile?.fullName || session?.user.fullName || ''}
            institutionalEmail={profile?.institutionalEmail || ''}
            photoUrl={data.photoUrl}
            initials={initials}
            roleLabels={roleLabels}
            isActive={isActive}
          />

          <ProfileInfoGrid items={infoItems} />

          <ProfilePersonalForm data={data} errors={errors} isSaving={isSaving} onChange={handleChange} onSubmit={(event) => { void handleSubmit(event).catch(() => { /* El hook muestra el error. */ }); }} />

          {!settingsAvailable && <MfaSecurityCard />}
        </>}
      </div>
    </PageWrapper>
  );
}
