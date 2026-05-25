import { Input } from '../ui/Input';
import { AdminSelectField } from './AdminSelectField';
import {
  CAMPUS_OPTIONS,
  NO_SELECTION_VALUE,
  ROLE_BY_USER_TYPE,
  ROLE_OPTIONS,
  USER_TYPE_FIELD_RULES,
  USER_TYPE_OPTIONS,
  normalizeOptionalSelect,
} from '../../features/admin/userFormConfig';
import type { AdminUserFormValues, UserStatus, UserType } from '../../features/admin/types';

interface AdminUserContextFieldsProps {
  values: AdminUserFormValues;
  isEdit: boolean;
  canAssignRole: boolean;
  setField: <K extends keyof AdminUserFormValues>(field: K, value: AdminUserFormValues[K]) => void;
}

export function AdminUserContextFields({ values, isEdit, canAssignRole, setField }: AdminUserContextFieldsProps) {
  const rules = USER_TYPE_FIELD_RULES[values.userType];

  const handleUserTypeChange = (userType: UserType) => {
    setField('userType', userType);
    setField('initialRoleCode', ROLE_BY_USER_TYPE[userType]);
    if (!USER_TYPE_FIELD_RULES[userType].showCampus) setField('campusCode', '');
    if (!USER_TYPE_FIELD_RULES[userType].showCareer) setField('careerCode', '');
    if (!USER_TYPE_FIELD_RULES[userType].showArea) setField('areaCode', '');
  };

  return (
    <>
      <AdminSelectField<UserType> label="Perfil" value={values.userType} options={USER_TYPE_OPTIONS} onChange={handleUserTypeChange} />
      {rules.showCampus && (
        <AdminSelectField
          label="Sede"
          value={values.campusCode || NO_SELECTION_VALUE}
          options={CAMPUS_OPTIONS}
          onChange={(value) => setField('campusCode', normalizeOptionalSelect(value))}
        />
      )}
      {rules.showCareer && (
        <Input label="Carrera" value={values.careerCode} onChange={(e) => setField('careerCode', e.target.value.toUpperCase())} />
      )}
      {rules.showArea && (
        <Input label="Área" value={values.areaCode} onChange={(e) => setField('areaCode', e.target.value.toUpperCase())} />
      )}
      {!isEdit && (
        <AdminSelectField<UserStatus> label="Estado" value={values.status ?? 'ACTIVE'} values={['ACTIVE', 'INACTIVE', 'DISABLED', 'PENDING']} onChange={(value) => setField('status', value)} />
      )}
      {!isEdit && canAssignRole && (
        <AdminSelectField label="Rol inicial" value={values.initialRoleCode} options={ROLE_OPTIONS} onChange={(value) => setField('initialRoleCode', value)} />
      )}
    </>
  );
}
