import { type FormEvent, type ReactNode, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile } from 'react-device-detect';
import { Save, UserPlus } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from '../ui/Modal';
import { AdminUserContextFields } from './AdminUserContextFields';
import { AdminUserRolePicker } from './AdminUserRolePicker';
import type { AccessRoleSummary, AdminUserFormValues, CreateUserPayload, UpdateUserPayload, UserDetail } from '../../features/admin/types';

interface AdminUserFormModalProps {
  open: boolean;
  user: UserDetail | null;
  roles: AccessRoleSummary[];
  isSaving: boolean;
  isLoadingRoles: boolean;
  canAssignRole: boolean;
  rolesError?: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: CreateUserPayload | UpdateUserPayload, userId?: string, roleCodes?: string[]) => Promise<void>;
}

const initialValues: AdminUserFormValues = {
  firstName: '',
  lastName: '',
  institutionalEmail: '',
  personalEmail: '',
  phone: '',
  campusCode: '',
  careerCode: '',
  areaCode: '',
  userType: 'STUDENT',
  status: 'ACTIVE',
  provider: 'GOOGLE',
  roleCodes: [],
};

function fromUser(user: UserDetail | null): AdminUserFormValues {
  if (!user) return initialValues;
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    institutionalEmail: user.institutionalEmail,
    personalEmail: user.personalEmail ?? '',
    phone: user.phone ?? '',
    photoUrl: user.photoUrl ?? '',
    campusCode: user.campusCode ?? '',
    careerCode: user.careerCode ?? '',
    areaCode: user.areaCode ?? '',
    userType: user.userType,
    status: user.status,
    provider: user.provider,
    roleCodes: user.roles.map((role) => role.code),
  };
}

function optionalText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function FormSection({
  title,
  children,
  className = '',
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section data-modal-step className={`rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)] ${className}`}>
      <h3 className="mb-[var(--space-4)] text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
        {title}
      </h3>
      {children}
    </section>
  );
}

export function AdminUserFormModal({
  open,
  user,
  roles,
  isSaving,
  isLoadingRoles,
  canAssignRole,
  rolesError,
  onOpenChange,
  onSubmit,
}: AdminUserFormModalProps) {
  const [values, setValues] = useState<AdminUserFormValues>(initialValues);
  const isEdit = Boolean(user);
  const isCompact = useMediaQuery({ query: '(max-width: 767px)' }) || isMobile;
  const inputClassName = "h-[48px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-4)] text-sm shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-accent)] focus:ring-[var(--border-accent)]/10 disabled:bg-[var(--surface-subtle)] disabled:text-[var(--text-muted)]";
  const labelClassName = "text-xs tracking-[var(--tracking-label)] text-[var(--text-muted)]";

  useEffect(() => {
    if (open) {
      setValues(fromUser(user));
    }
  }, [open, user]);

  const setField = <K extends keyof AdminUserFormValues>(field: K, value: AdminUserFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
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
    const payload = isEdit
      ? { ...basePayload, status: values.status }
      : {
          ...basePayload,
          institutionalEmail: values.institutionalEmail.trim(),
          status: values.status,
          provider: values.provider,
        };

    await onSubmit(payload, user?.id, values.roleCodes);
  };

  const isRoleSelectionPending = canAssignRole && isLoadingRoles;
  const shouldSelectRole = canAssignRole && roles.length > 0 && !isLoadingRoles && values.roleCodes.length === 0;
  const modalMode = isEdit ? 'Editar usuario' : 'Nuevo usuario';
  const modalDescription = isEdit
    ? 'Actualiza los datos institucionales y roles asignados sin cambiar el correo de acceso.'
    : 'Registra el perfil institucional y asigna sus roles activos para habilitar accesos.';
  const submitLabel = isEdit ? 'Guardar cambios' : 'Crear usuario';
  const SubmitIcon = isEdit ? Save : UserPlus;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="w-[calc(100vw_-_var(--space-4))] max-w-[800px] gap-0 overflow-hidden border border-[var(--border-default)] bg-[var(--surface-page)] p-0 shadow-[var(--shadow-modal)] sm:w-[calc(100vw_-_var(--space-8))]">
        <ModalHeader data-modal-step className="border-b border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-5)] py-[var(--space-5)] pr-[var(--space-12)] text-left">
          <ModalTitle className="text-2xl font-black tracking-[var(--tracking-tight)]">
            {modalMode}
          </ModalTitle>
          <ModalDescription className="max-w-2xl text-sm text-[var(--text-muted)]">
            {modalDescription}
          </ModalDescription>
        </ModalHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className={`min-h-0 flex-1 overflow-y-auto ${isCompact ? 'p-[var(--space-4)]' : 'p-[var(--space-5)]'}`}>
            <div className="flex flex-col gap-[var(--space-5)]">
              <FormSection title="Datos personales">
                <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
                  <Input label="Nombre" value={values.firstName} labelClassName={labelClassName} className={inputClassName} placeholder="Nombres" onChange={(e) => setField('firstName', e.target.value)} required />
                  <Input label="Apellido" value={values.lastName} labelClassName={labelClassName} className={inputClassName} placeholder="Apellidos" onChange={(e) => setField('lastName', e.target.value)} required />
                  <div className="sm:col-span-2">
                    <Input label="Correo institucional" value={values.institutionalEmail} labelClassName={labelClassName} className={inputClassName} placeholder="usuario@tecsup.edu.pe" onChange={(e) => setField('institutionalEmail', e.target.value)} disabled={isEdit} required={!isEdit} />
                  </div>
                  <Input label="Correo personal" value={values.personalEmail} labelClassName={labelClassName} className={inputClassName} placeholder="correo personal" onChange={(e) => setField('personalEmail', e.target.value)} />
                  <Input label="Teléfono" value={values.phone} labelClassName={labelClassName} className={inputClassName} placeholder="Número de contacto" onChange={(e) => setField('phone', e.target.value)} />
                </div>
              </FormSection>

              <FormSection title="Acceso institucional">
                <div data-modal-step className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
                  <AdminUserContextFields values={values} setField={setField} />
                </div>
              </FormSection>

              {canAssignRole && (
                <div data-modal-step>
                  <AdminUserRolePicker
                    roles={roles}
                    selectedRoleCodes={values.roleCodes}
                    isLoading={isLoadingRoles}
                    disabled={isSaving}
                    error={rolesError}
                    onChange={(roleCodes) => setField('roleCodes', roleCodes)}
                  />
                </div>
              )}
            </div>
          </div>

          {shouldSelectRole && (
            <p data-modal-step className="border-t border-[var(--border-default)] bg-[var(--color-danger-bg)] px-[var(--space-5)] py-[var(--space-3)] text-xs font-bold text-[var(--color-danger)]">
              Selecciona al menos un rol para guardar el usuario.
            </p>
          )}

          <div data-modal-step className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-5)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outlined"
              onClick={() => onOpenChange(false)}
              className="h-9 px-4 text-xs font-bold shadow-none"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="navy"
              disabled={isSaving || isRoleSelectionPending || shouldSelectRole}
              className="h-9 border border-[var(--border-brand)] px-4 text-xs font-bold shadow-[var(--shadow-card)]"
            >
              <SubmitIcon size={16} aria-hidden="true" />
              {isSaving ? 'Guardando...' : submitLabel}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
