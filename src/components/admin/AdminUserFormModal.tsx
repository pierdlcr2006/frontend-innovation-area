import { type FormEvent, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
} from '../ui/Modal';
import { AdminUserContextFields } from './AdminUserContextFields';
import { AdminUserRolesEditor } from './AdminUserRolesEditor';
import { ROLE_BY_USER_TYPE } from '../../features/admin/userFormConfig';
import type { AdminUserFormValues, CreateUserPayload, UpdateUserPayload, UserDetail } from '../../features/admin/types';

interface AdminUserFormModalProps {
  open: boolean;
  user: UserDetail | null;
  isSaving: boolean;
  canAssignRole: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: CreateUserPayload | UpdateUserPayload, userId?: string, initialRoleCode?: string) => Promise<void>;
  onAssignRole: (userId: string, roleCode: string) => Promise<unknown>;
  onRemoveRole: (userId: string, roleCode: string) => Promise<unknown>;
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
  initialRoleCode: ROLE_BY_USER_TYPE.STUDENT,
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
    initialRoleCode: user.roles[0]?.code ?? ROLE_BY_USER_TYPE[user.userType],
  };
}

function optionalText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function AdminUserFormModal({ open, user, isSaving, canAssignRole, onOpenChange, onSubmit, onAssignRole, onRemoveRole }: AdminUserFormModalProps) {
  const [values, setValues] = useState<AdminUserFormValues>(initialValues);
  const isEdit = Boolean(user);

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
      ? basePayload
      : {
          ...basePayload,
          institutionalEmail: values.institutionalEmail.trim(),
          status: values.status,
          provider: values.provider,
        };

    await onSubmit(payload, user?.id, values.initialRoleCode);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="bg-[var(--surface-base)]">
        <ModalHeader>
          <ModalTitle>{isEdit ? 'Editar usuario' : 'Nuevo usuario'}</ModalTitle>
        </ModalHeader>
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto pr-[var(--space-2)]">
          <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
            <Input label="Nombre" value={values.firstName} onChange={(e) => setField('firstName', e.target.value)} required />
            <Input label="Apellido" value={values.lastName} onChange={(e) => setField('lastName', e.target.value)} required />
            <Input label="Correo institucional" value={values.institutionalEmail} onChange={(e) => setField('institutionalEmail', e.target.value)} disabled={isEdit} required={!isEdit} />
            <Input label="Correo personal" value={values.personalEmail} onChange={(e) => setField('personalEmail', e.target.value)} />
            <Input label="Teléfono" value={values.phone} onChange={(e) => setField('phone', e.target.value)} />
            <AdminUserContextFields values={values} isEdit={isEdit} canAssignRole={canAssignRole} setField={setField} />
          </div>

          {user && <AdminUserRolesEditor user={user} canAssignRole={canAssignRole} isSaving={isSaving} onAssignRole={onAssignRole} onRemoveRole={onRemoveRole} />}

          <div className="mt-[var(--space-6)] flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" variant="navy" disabled={isSaving}><Save size={16} aria-hidden="true" /> Guardar</Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
