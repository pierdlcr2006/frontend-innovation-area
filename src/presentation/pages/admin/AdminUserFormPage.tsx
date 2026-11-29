import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, UserPlus } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { CancelButton } from '../../components/ui/CancelButton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { Loading } from '../../components/ui/Spinner';
import { AdminUserContextFields } from '../../components/admin/AdminUserContextFields';
import { AdminUserRolePicker } from '../../components/admin/AdminUserRolePicker';
import { useAdminUsers } from '../../hooks/admin/useAdminUsers';
import { translateUserError } from '@shared/errorMessages';
import type { AdminUserFormValues, SearchUsersParams } from '@application/dtos';
import type { UserDetail } from '@domain';

// Referencia estable: un objeto literal inline como argumento del hook se
// recrearía en cada render, invalidando su useMemo/useCallback internos y
// disparando un loop infinito de fetch → setState → render.
const USERS_QUERY: SearchUsersParams = { page: 0, size: 1 };

const emptyValues: AdminUserFormValues = {
  firstName: '',
  lastName: '',
  institutionalEmail: '',
  personalEmail: '',
  phone: '',
  photoUrl: '',
  campusCode: '',
  careerCode: '',
  areaCode: '',
  userType: 'STUDENT',
  status: 'ACTIVE',
  // Los usuarios creados por el admin nacen como LOCAL: reciben credencial de
  // contraseña y pueden usar la recuperación. Las cuentas GOOGLE se
  // autoprovisionan al iniciar sesión con OAuth, no se crean a mano.
  provider: 'LOCAL',
  roleCodes: [],
};

function fromUser(user: UserDetail): AdminUserFormValues {
  return {
    firstName: user.firstName ?? '',
    lastName: user.lastName ?? '',
    institutionalEmail: user.institutionalEmail ?? '',
    personalEmail: user.personalEmail ?? '',
    phone: user.phone ?? '',
    photoUrl: user.photoUrl ?? '',
    campusCode: user.campusCode ?? '',
    careerCode: user.careerCode ?? '',
    areaCode: user.areaCode ?? '',
    userType: user.userType ?? 'STUDENT',
    status: user.status ?? 'ACTIVE',
    provider: user.provider ?? 'LOCAL',
    roleCodes: user.roles ? user.roles.map((role) => role.code) : [],
  };
}

function optionalText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function AdminUserFormPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(userId);
  const users = useAdminUsers(USERS_QUERY);

  const [values, setValues] = useState<AdminUserFormValues>(emptyValues);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(!isEdit);

  useEffect(() => {
    if (!isEdit || !userId) return;
    let active = true;
    void users.selectUser(userId).then((detail) => {
      if (active && detail) {
        setValues(fromUser(detail));
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, userId]);

  // La página también se abre desde la guía interactiva (onboarding), que
  // dispara estos eventos para volver al listado al finalizar/omitir el tour.
  useEffect(() => {
    const handleClose = () => navigate('/admin/users');
    const eventName = isEdit ? 'cdi:onboarding:admin-users-close-edit' : 'cdi:onboarding:admin-users-close-create';
    window.addEventListener(eventName, handleClose);
    return () => window.removeEventListener(eventName, handleClose);
  }, [navigate, isEdit]);

  const setField = <K extends keyof AdminUserFormValues>(field: K, value: AdminUserFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const firstNameError = submitted && !values.firstName.trim() ? 'Ingresa un nombre.' : '';
  const lastNameError = submitted && !values.lastName.trim() ? 'Ingresa un apellido.' : '';
  const emailError = submitted && !isEdit && !values.institutionalEmail.trim() ? 'Ingresa un correo institucional.' : '';

  const isRoleSelectionPending = users.capabilities.canAssignRole && users.isLoadingRoles;
  const shouldSelectRole = users.capabilities.canAssignRole && users.roles.length > 0 && !users.isLoadingRoles && values.roleCodes.length === 0;

  const handleSubmit = async (evt: FormEvent) => {
    evt.preventDefault();
    setSubmitted(true);
    setError(null);

    if (!values.firstName.trim() || !values.lastName.trim() || (!isEdit && !values.institutionalEmail.trim())) return;
    if (isRoleSelectionPending || shouldSelectRole) return;

    const basePayload = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      personalEmail: optionalText(values.personalEmail),
      phone: optionalText(values.phone),
      photoUrl: optionalText(values.photoUrl),
      campusCode: optionalText(values.campusCode),
      careerCode: optionalText(values.careerCode),
      areaCode: optionalText(values.areaCode),
      userType: values.userType,
    };

    try {
      if (isEdit) {
        const updated = await users.updateUser(userId!, basePayload);
        if (users.selectedUser && users.selectedUser.status !== values.status && values.status) {
          await users.changeStatus(userId!, values.status);
        }
        if (users.capabilities.canAssignRole) {
          await users.syncRoles(userId!, updated.roles.map((role) => role.code), values.roleCodes);
        }
        navigate('/admin/users', { state: { feedback: { type: 'success', message: 'Usuario actualizado correctamente.' } } });
      } else {
        const created = await users.createUser({
          ...basePayload,
          institutionalEmail: values.institutionalEmail.trim(),
          status: values.status,
          provider: values.provider,
        });
        if (users.capabilities.canAssignRole && values.roleCodes.length > 0) {
          await users.syncRoles(created.id, created.roles.map((role) => role.code), values.roleCodes);
        }
        navigate('/admin/users', { state: { feedback: { type: 'success', message: 'Usuario creado correctamente.' } } });
      }
    } catch (err) {
      setError(translateUserError(err, isEdit ? 'update' : 'create'));
    }
  };

  const labelClassName = 'text-xs tracking-[var(--tracking-label)] text-[var(--text-muted)]';
  const inputClassName = 'h-[48px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-4)] text-sm shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-accent)] focus:ring-[var(--border-accent)]/10 disabled:bg-[var(--surface-subtle)] disabled:text-[var(--text-muted)]';

  if (isEdit && !hydrated) {
    return (
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Gestión de usuarios', href: '/admin/users' },
          { label: 'Editar usuario', active: true },
        ]}
        className="pb-20"
      >
        <Loading message="Cargando usuario..." />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Gestión de usuarios', href: '/admin/users' },
        { label: isEdit ? 'Editar usuario' : 'Nuevo usuario', active: true },
      ]}
      className="pb-20"
    >
      {error && <FeedbackAlert type="error" message={error} onDismiss={() => setError(null)} />}

      <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-5)]">
        <Card data-tour="admin.users.form.identity" className="space-y-[var(--space-4)]">
          <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Datos personales</h2>
          <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
            <Input label="Nombre" value={values.firstName} labelClassName={labelClassName} className={inputClassName} placeholder="Nombres" error={firstNameError} onChange={(e) => setField('firstName', e.target.value)} required />
            <Input label="Apellido" value={values.lastName} labelClassName={labelClassName} className={inputClassName} placeholder="Apellidos" error={lastNameError} onChange={(e) => setField('lastName', e.target.value)} required />
            <div className="sm:col-span-2">
              <Input
                label="Correo institucional"
                value={values.institutionalEmail}
                labelClassName={labelClassName}
                className={inputClassName}
                placeholder="usuario@tecsup.edu.pe"
                error={emailError}
                onChange={(e) => setField('institutionalEmail', e.target.value)}
                disabled={isEdit}
                required={!isEdit}
              />
            </div>
            <Input label="Correo personal" value={values.personalEmail} labelClassName={labelClassName} className={inputClassName} placeholder="correo personal" onChange={(e) => setField('personalEmail', e.target.value)} />
            <Input label="Teléfono" value={values.phone} labelClassName={labelClassName} className={inputClassName} placeholder="Número de contacto" onChange={(e) => setField('phone', e.target.value)} />
          </div>
        </Card>

        <Card data-tour="admin.users.form.access" className="space-y-[var(--space-4)]">
          <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Acceso institucional</h2>
          <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
            <AdminUserContextFields values={values} setField={setField} isEdit={isEdit} />
          </div>
        </Card>

        {users.capabilities.canAssignRole && (
          <div data-tour="admin.users.form.roles">
            <AdminUserRolePicker
              roles={users.roles}
              selectedRoleCodes={values.roleCodes}
              isLoading={users.isLoadingRoles}
              disabled={users.isMutating}
              error={users.rolesError}
              onChange={(roleCodes) => setField('roleCodes', roleCodes)}
            />
          </div>
        )}

        {shouldSelectRole && (
          <p className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] px-[var(--space-4)] py-[var(--space-3)] text-xs font-bold text-[var(--color-danger)]">
            Selecciona al menos un rol para guardar el usuario.
          </p>
        )}

        <div data-tour="admin.users.form.submit" className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:items-center sm:justify-end">
          <CancelButton
            onClick={() => navigate('/admin/users')}
            disabled={users.isMutating}
            className="h-10 px-5 text-xs font-bold shadow-[var(--shadow-card)]"
          />
          <Button
            type="submit"
            variant="navy"
            disabled={users.isMutating || isRoleSelectionPending || shouldSelectRole}
            className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
          >
            {isEdit ? <Save size={16} aria-hidden="true" /> : <UserPlus size={16} aria-hidden="true" />}
            {users.isMutating ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear usuario'}
          </Button>
        </div>
      </form>
    </PageWrapper>
  );
}

export default AdminUserFormPage;
