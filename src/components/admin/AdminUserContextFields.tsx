import { Input } from '../ui/Input';
import { AdminSelectField } from './AdminSelectField';
import {
  CAMPUS_OPTIONS,
  NO_SELECTION_VALUE,
  USER_TYPE_FIELD_RULES,
  USER_TYPE_OPTIONS,
  normalizeOptionalSelect,
} from '../../features/admin/userFormConfig';
import type { AdminUserFormValues, UserStatus, UserType } from '../../features/admin/types';

interface AdminUserContextFieldsProps {
  values: AdminUserFormValues;
  setField: <K extends keyof AdminUserFormValues>(field: K, value: AdminUserFormValues[K]) => void;
}

export function AdminUserContextFields({ values, setField }: AdminUserContextFieldsProps) {
  const rules = USER_TYPE_FIELD_RULES[values.userType];
  const labelClassName = "text-[var(--text-xs)] tracking-[var(--tracking-label)] text-[var(--text-muted)]";
  const inputClassName = "h-[48px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-4)] text-[var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-accent)] focus:ring-[var(--border-accent)]/10";
  const triggerClassName = "h-[48px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-4)] text-[var(--text-sm)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)]";

  const handleUserTypeChange = (userType: UserType) => {
    setField('userType', userType);
    if (!USER_TYPE_FIELD_RULES[userType].showCampus) setField('campusCode', '');
    if (!USER_TYPE_FIELD_RULES[userType].showCareer) setField('careerCode', '');
    if (!USER_TYPE_FIELD_RULES[userType].showArea) setField('areaCode', '');
  };

  return (
    <>
      <AdminSelectField<UserType> label="Tipo de usuario" value={values.userType} options={USER_TYPE_OPTIONS} labelClassName={labelClassName} triggerClassName={triggerClassName} onChange={handleUserTypeChange} />
      {rules.showCampus && (
        <AdminSelectField
          label="Sede"
          value={values.campusCode || NO_SELECTION_VALUE}
          options={CAMPUS_OPTIONS}
          labelClassName={labelClassName}
          triggerClassName={triggerClassName}
          onChange={(value) => setField('campusCode', normalizeOptionalSelect(value))}
        />
      )}
      {rules.showCareer && (
        <Input label="Carrera" value={values.careerCode} labelClassName={labelClassName} className={inputClassName} onChange={(e) => setField('careerCode', e.target.value.toUpperCase())} />
      )}
      {rules.showArea && (
        <Input label="Área" value={values.areaCode} labelClassName={labelClassName} className={inputClassName} onChange={(e) => setField('areaCode', e.target.value.toUpperCase())} />
      )}
      <AdminSelectField<UserStatus> label="Estado" value={values.status ?? 'ACTIVE'} values={['ACTIVE', 'INACTIVE', 'DISABLED', 'PENDING']} labelClassName={labelClassName} triggerClassName={triggerClassName} onChange={(value) => setField('status', value)} />
    </>
  );
}
