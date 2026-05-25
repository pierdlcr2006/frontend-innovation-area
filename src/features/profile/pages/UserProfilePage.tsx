/* src/features/profile/pages/UserProfilePage.tsx */
import { useEffect, useState } from 'react';
import { useUserProfile } from '../hooks/useUserProfile';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { Skeleton } from '../../../components/ui/Skeleton';
import { Avatar } from '../../../components/ui/Avatar';
import { Badge } from '../../../components/ui/Badge';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Camera, 
  Lock, 
  CheckCircle, 
  AlertCircle,
  Building
} from 'lucide-react';
import { useAuthStore } from '../../../store/useAuthStore';

function translateRole(role: string): string {
  const translations: Record<string, string> = {
    ADMIN: 'Administrador',
    SUPER_ADMIN: 'Super Administrador',
    INNOVATION_ADMIN: 'Administrador de Innovación',
    COORDINATOR: 'Coordinador',
    MENTOR: 'Mentor',
    TEACHER: 'Docente',
    STUDENT: 'Estudiante',
    STAFF: 'Administrativo',
    GUEST: 'Invitado',
  };
  return translations[role.toUpperCase()] || role;
}

// Form validation helper
interface FormErrors {
  firstName?: string;
  lastName?: string;
  personalEmail?: string;
  phone?: string;
  photoUrl?: string;
}

export function UserProfilePage() {
  const { profile, isLoading, isSaving, error, success, updateProfile, clearSuccess, clearError } = useUserProfile();
  const session = useAuthStore((state) => state.session);
  
  // Local form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    personalEmail: '',
    phone: '',
    photoUrl: '',
    campusCode: '',
    careerCode: '',
    areaCode: '',
    userType: 'STUDENT',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  // Sync loaded profile into state
  useEffect(() => {
    if (profile) {
      setFormData({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        personalEmail: profile.personalEmail || '',
        phone: profile.phone || '',
        photoUrl: profile.photoUrl || '',
        campusCode: profile.campusCode || '',
        careerCode: profile.careerCode || '',
        areaCode: profile.areaCode || '',
        userType: profile.userType || 'STUDENT',
      });
    }
  }, [profile]);

  // Clear feedback messages on unmount
  useEffect(() => {
    return () => {
      clearSuccess();
      clearError();
    };
  }, [clearSuccess, clearError]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear validation error when editing
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    clearSuccess();
    clearError();
  };

  const validate = (): boolean => {
    const tempErrors: FormErrors = {};
    if (!formData.firstName.trim()) {
      tempErrors.firstName = 'El nombre es obligatorio.';
    } else if (formData.firstName.length > 90) {
      tempErrors.firstName = 'El nombre no debe superar los 90 caracteres.';
    }

    if (!formData.lastName.trim()) {
      tempErrors.lastName = 'El apellido es obligatorio.';
    } else if (formData.lastName.length > 90) {
      tempErrors.lastName = 'El apellido no debe superar los 90 caracteres.';
    }

    if (formData.personalEmail.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.personalEmail)) {
        tempErrors.personalEmail = 'Ingresa un correo electrónico válido.';
      } else if (formData.personalEmail.length > 180) {
        tempErrors.personalEmail = 'El correo no debe superar los 180 caracteres.';
      }
    }

    if (formData.phone && formData.phone.length > 30) {
      tempErrors.phone = 'El teléfono no debe superar los 30 caracteres.';
    }

    if (formData.photoUrl && formData.photoUrl.length > 500) {
      tempErrors.photoUrl = 'La URL de la foto no debe superar los 500 caracteres.';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await updateProfile({
        firstName: formData.firstName,
        lastName: formData.lastName,
        personalEmail: formData.personalEmail || null,
        phone: formData.phone || null,
        photoUrl: formData.photoUrl || null,
        campusCode: formData.campusCode || null,
        careerCode: formData.careerCode || null,
        areaCode: formData.areaCode || null,
        userType: formData.userType as any,
      });
      // Scroll to top of window to see success message
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // Error handled by hook
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Compute initials for avatar fallback
  const userInitials = profile?.fullName
    ? profile.fullName.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')
    : session?.user.fullName.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'U';

  const userTypeTranslation = {
    STUDENT: 'Estudiante',
    TEACHER: 'Docente',
    ADMIN: 'Administrador',
    STAFF: 'Administrativo',
    COORDINATOR: 'Coordinador',
  }[formData.userType] || formData.userType;

  if (isLoading) {
    return (
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Mi Perfil', active: true }
        ]}
        title="Mi Perfil"
        subtitle="Cargando tu información..."
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="flex flex-col items-center p-8 gap-6">
            <Skeleton className="w-[120px] h-[120px] rounded-full" />
            <Skeleton className="w-48 h-6 rounded-md" />
            <Skeleton className="w-36 h-4 rounded-md" />
            <div className="w-full space-y-3 mt-4">
              <Skeleton className="w-full h-10 rounded-md" />
            </div>
          </Card>
          <Card className="lg:col-span-2 p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="w-24 h-4 rounded-md" />
                  <Skeleton className="w-full h-[50px] rounded-full" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Mi Perfil', active: true }
      ]}
      title="Mi Perfil"
      subtitle="Administra tu información personal y académica"
    >
      <div className="flex flex-col gap-6">
        {/* Status Messages */}
        {success && (
          <Card className="flex items-center gap-4 border border-[var(--color-success)] bg-[var(--color-success-bg)] p-4 shadow-sm">
            <CheckCircle className="text-[var(--color-success)] shrink-0" size={24} />
            <p className="text-[var(--text-sm)] font-bold text-[var(--color-success)]">
              ¡Tu perfil ha sido actualizado con éxito!
            </p>
          </Card>
        )}

        {error && (
          <Card className="flex items-center gap-4 border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-4 shadow-sm">
            <AlertCircle className="text-[var(--color-danger)] shrink-0" size={24} />
            <p className="text-[var(--text-sm)] font-bold text-[var(--color-danger)]">
              {error}
            </p>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Col 1: Card Avatar and Badge Info */}
          <div className="flex flex-col gap-6">
            <Card className="flex flex-col items-center p-8 gap-6 border border-[var(--border-subtle)] relative overflow-hidden group">
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[var(--color-brand-500)] to-[var(--color-accent-500)]" />
              
              <div className="relative">
                <Avatar 
                  src={formData.photoUrl || undefined} 
                  fallback={userInitials} 
                  size="lg" 
                  className="w-[120px] h-[120px] text-2xl border-4 border-white shadow-md ring-2 ring-[var(--border-default)]" 
                />
                <div className="absolute bottom-1 right-1 bg-[var(--color-brand-500)] text-white p-2 rounded-full shadow-md group-hover:scale-110 transition-transform">
                  <Camera size={16} />
                </div>
              </div>

              <div className="text-center space-y-1 w-full min-w-0">
                <h2 className="text-[var(--text-xl)] font-black text-[var(--text-primary)] truncate">{profile?.fullName}</h2>
                <p className="text-[var(--text-sm)] text-[var(--text-muted)] truncate">{profile?.institutionalEmail}</p>
                <div className="flex flex-wrap gap-2 justify-center pt-2">
                  {session?.user.roles.map((role) => (
                    <Badge key={role} variant="role" className="bg-[var(--color-brand-100)] text-[var(--color-brand-700)] font-bold text-[10px] uppercase">
                      {translateRole(role)}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Photo Url input helper */}
              <div className="w-full border-t border-[var(--border-subtle)] pt-6 mt-2">
                <Input
                  label="URL del Avatar / Foto"
                  name="photoUrl"
                  placeholder="https://ejemplo.com/mi-foto.png"
                  value={formData.photoUrl}
                  onChange={handleChange}
                  error={errors.photoUrl}
                  icon={<Camera size={18} className="opacity-60" />}
                  className="h-[50px] rounded-xl text-sm"
                />
              </div>
            </Card>
          </div>

          {/* Col 2 & 3: Profile Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              <Card className="p-6 md:p-8 space-y-8 border border-[var(--border-subtle)]">
                
                {/* Personal Information Group */}
                <div className="space-y-6">
                  <div className="border-b border-[var(--border-subtle)] pb-3 flex items-center gap-2">
                    <User size={20} className="text-[var(--color-brand-500)]" />
                    <h3 className="text-sm md:text-base font-black uppercase tracking-wider text-[var(--text-primary)]">Información Personal</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="Nombres"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      error={errors.firstName}
                      icon={<User size={18} className="opacity-60" />}
                      className="h-[50px] rounded-xl text-sm focus:ring-[var(--color-brand-500)]/10"
                    />

                    <Input
                      label="Apellidos"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      error={errors.lastName}
                      icon={<User size={18} className="opacity-60" />}
                      className="h-[50px] rounded-xl text-sm focus:ring-[var(--color-brand-500)]/10"
                    />

                    <Input
                      label="Correo Electrónico Personal"
                      name="personalEmail"
                      type="email"
                      placeholder="correo@ejemplo.com"
                      value={formData.personalEmail}
                      onChange={handleChange}
                      error={errors.personalEmail}
                      icon={<Mail size={18} className="opacity-60" />}
                      className="h-[50px] rounded-xl text-sm focus:ring-[var(--color-brand-500)]/10"
                    />

                    <Input
                      label="Teléfono / Celular"
                      name="phone"
                      type="tel"
                      placeholder="+51 987 654 321"
                      value={formData.phone}
                      onChange={handleChange}
                      error={errors.phone}
                      icon={<Phone size={18} className="opacity-60" />}
                      className="h-[50px] rounded-xl text-sm focus:ring-[var(--color-brand-500)]/10"
                    />
                  </div>
                </div>

                {/* Institutional Information Group (Read Only) */}
                <div className="space-y-6">
                  <div className="border-b border-[var(--border-subtle)] pb-3 flex items-center gap-2">
                    <Lock size={20} className="text-[var(--color-brand-500)]" />
                    <h3 className="text-sm md:text-base font-black uppercase tracking-wider text-[var(--text-primary)]">Información Institucional <span className="text-[10px] font-bold text-slate-400 normal-case ml-2">(Solo Lectura)</span></h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="Correo Institucional"
                      name="institutionalEmail"
                      value={profile?.institutionalEmail || ''}
                      disabled
                      icon={<Mail size={18} className="opacity-40" />}
                      iconClassName="text-slate-400"
                      className="h-[50px] rounded-xl text-sm bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed"
                    />

                    <Input
                      label="Tipo de Usuario"
                      name="userTypeTranslation"
                      value={userTypeTranslation}
                      disabled
                      icon={<GraduationCap size={18} className="opacity-40" />}
                      iconClassName="text-slate-400"
                      className="h-[50px] rounded-xl text-sm bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed"
                    />

                    <Input
                      label="Sede / Campus"
                      name="campusCode"
                      value={formData.campusCode || 'Sin Sede Asignada'}
                      disabled
                      icon={<MapPin size={18} className="opacity-40" />}
                      iconClassName="text-slate-400"
                      className="h-[50px] rounded-xl text-sm bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed"
                    />

                    <Input
                      label="Carrera Profesional"
                      name="careerCode"
                      value={formData.careerCode || 'Sin Carrera Asignada'}
                      disabled
                      icon={<Briefcase size={18} className="opacity-40" />}
                      iconClassName="text-slate-400"
                      className="h-[50px] rounded-xl text-sm bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed"
                    />

                    <Input
                      label="Departamento / Área de Innovación"
                      name="areaCode"
                      value={formData.areaCode || 'Sin Área Asignada'}
                      disabled
                      icon={<Building size={18} className="opacity-40" />}
                      iconClassName="text-slate-400"
                      className="h-[50px] rounded-xl text-sm bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Form Action */}
                <div className="flex justify-end pt-4 border-t border-[var(--border-subtle)]">
                  <Button
                    type="submit"
                    variant="navy"
                    disabled={isSaving}
                    className="h-12 px-8 rounded-full font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 min-w-[180px] shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                  </Button>
                </div>

              </Card>
            </form>
          </div>

        </div>
      </div>
    </PageWrapper>
  );
}
