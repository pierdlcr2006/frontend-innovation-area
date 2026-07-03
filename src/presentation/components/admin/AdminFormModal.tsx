import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile } from 'react-device-detect';
import { Save, UserPlus, Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { CancelButton } from '../ui/CancelButton';
import { FormModalShell } from '../ui/FormModalShell';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Modal } from '../ui/Modal';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { AdminUserContextFields } from './AdminUserContextFields';
import { AdminUserRolePicker } from './AdminUserRolePicker';
import { AdminSelectField } from './AdminSelectField';
import { Switch } from '../ui/Switch';
import { CAMPUS_OPTIONS, NO_SELECTION_VALUE } from './userFormConfig';
import type { AccessRoleSummary } from '@domain';

// Project Form helpers
function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function formatDateEs(dateStr?: string | null): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

function mapIdToCode(idOrCode: string | null | undefined): string {
  if (!idOrCode) return 'SUSTAINABILITY';
  const upper = idOrCode.trim().toUpperCase();
  if (upper.endsWith('000000000001') || upper === 'EDTECH') return 'EDTECH';
  if (upper.endsWith('000000000002') || upper === 'INDUSTRY_4_0') return 'INDUSTRY_4_0';
  if (upper.endsWith('000000000003') || upper === 'SUSTAINABILITY') return 'SUSTAINABILITY';
  if (upper.endsWith('000000000004') || upper === 'ENTREPRENEURSHIP') return 'ENTREPRENEURSHIP';
  if (upper.endsWith('000000000005') || upper === 'SOCIAL_INNOVATION') return 'SOCIAL_INNOVATION';
  return idOrCode;
}

function mapCareerCode(career: string | null | undefined): string {
  if (!career) return 'Diseño y Desarrollo de Software';
  const c = career.trim().toUpperCase();
  if (c.includes('SOFTWARE') || c.includes('DISEÑO') || c.includes('DISENO')) return 'Diseño y Desarrollo de Software';
  if (c.includes('ELECTRICIDAD')) return 'Electricidad Industrial';
  if (c.includes('AGRÍCOLA') || c.includes('AGRICOLA')) return 'Tecnología Agrícola';
  if (c.includes('MECATRÓNICA') || c.includes('MECATRONICA')) return 'Mecatrónica Industrial';
  return career;
}

function mapCampusCode(campus: string | null | undefined): string {
  if (!campus) return 'LIMA';
  const c = campus.trim().toUpperCase();
  if (c === 'LIMA') return 'LIMA';
  if (c === 'AREQUIPA') return 'AREQUIPA';
  if (c === 'TRUJILLO') return 'TRUJILLO';
  return campus;
}

// User Form helpers
const initialUserValues = {
  firstName: '',
  lastName: '',
  institutionalEmail: '',
  personalEmail: '',
  phone: '',
  photoUrl: '',
  campusCode: '',
  careerCode: '',
  areaCode: '',
  userType: 'STUDENT' as const,
  status: 'ACTIVE' as const,
  // Los usuarios creados por el admin nacen como LOCAL: reciben credencial de
  // contraseña y pueden usar la recuperación. Las cuentas GOOGLE se
  // autoprovisionan al iniciar sesión con OAuth, no se crean a mano.
  provider: 'LOCAL' as const,
  roleCodes: [] as string[],
};

function fromUser(user: any): typeof initialUserValues {
  if (!user) return initialUserValues;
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
    roleCodes: user.roles ? user.roles.map((role: any) => typeof role === 'string' ? role : role.code) : [],
  };
}

function optionalText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

// Subcomponents
function FormSection({
  title,
  children,
  className = '',
  tourId,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  tourId?: string;
}) {
  return (
    <section data-modal-step data-tour={tourId} className={`rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)] ${className}`}>
      <h3 className="mb-[var(--space-4)] text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
        {title}
      </h3>
      {children}
    </section>
  );
}

// Team Options
const TEAM_CAMPUS_OPTIONS = CAMPUS_OPTIONS.filter((option) => option.value !== NO_SELECTION_VALUE);
const PROJECT_INNOVATION_LINE_OPTIONS = [
  { value: 'ENTREPRENEURSHIP', label: 'Emprendimiento' },
  { value: 'INDUSTRY_4_0', label: 'Industria 4.0' },
  { value: 'SOCIAL_INNOVATION', label: 'Innovación Social' },
  { value: 'SUSTAINABILITY', label: 'Sostenibilidad' },
  { value: 'EDTECH', label: 'Tecnología Educativa' },
];
const PROJECT_CAMPUS_OPTIONS = [
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'LIMA', label: 'Lima' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];
const PROJECT_CAREER_OPTIONS = [
  { value: 'Diseño y Desarrollo de Software', label: 'Diseño y Desarrollo de Software' },
  { value: 'Electricidad Industrial', label: 'Electricidad Industrial' },
  { value: 'Mecatrónica Industrial', label: 'Mecatrónica Industrial' },
  { value: 'Tecnología Agrícola', label: 'Tecnología Agrícola' },
];
const EVENT_TYPE_OPTIONS = [
  { value: 'PITCH_COMPETITION', label: 'Pitch Competition' },
  { value: 'INNOVATION_CHALLENGE', label: 'Innovation Challenge' },
];

function tagsToText(tags?: string[]) {
  return tags?.join(', ') ?? '';
}

function parseTags(value: string) {
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

interface AdminFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: 'user' | 'team' | 'project' | 'innovation_line' | 'stage' | 'event';
  initialData?: any;
  isSaving: boolean;

  // User Specific
  roles?: AccessRoleSummary[];
  isLoadingRoles?: boolean;
  canAssignRole?: boolean;
  rolesError?: string | null;

  // Callbacks
  onSubmit: (payload: any, id?: string, extraData?: any) => Promise<any> | void;
}

export function AdminFormModal({
  open,
  onOpenChange,
  type,
  initialData,
  isSaving,
  roles = [],
  isLoadingRoles = false,
  canAssignRole = false,
  rolesError = null,
  onSubmit,
}: AdminFormModalProps) {
  const isCompact = useMediaQuery({ query: '(max-width: 767px)' }) || isMobile;
  const isEdit = Boolean(initialData);

  // Form States
  const [userValues, setUserValues] = useState(initialUserValues);
  const [teamValues, setTeamValues] = useState({ name: '', description: '', campusCode: 'LIMA', tags: [] as string[] });
  const [teamTagsText, setTeamTagsText] = useState('');
  const [projectValues, setProjectValues] = useState({
    name: '',
    description: '',
    executiveSummary: '',
    innovationLineCode: 'SUSTAINABILITY',
    campusCode: 'LIMA',
    careerCode: 'Diseño y Desarrollo de Software',
    startDate: getTodayDate(),
    endDate: getTodayDate(),
  });
  const [lineValues, setLineValues] = useState({ code: '', name: '', description: '' });
  const [eventValues, setEventValues] = useState({ type: '', name: '', description: '', active: true });
  const [stageValues, setStageValues] = useState({
    name: '',
    description: '',
    startDate: getTodayDate(),
    endDate: getTodayDate(),
    orderIndex: 1,
  });

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Synchronize initial data when modal opens
  useEffect(() => {
    if (open) {
      setSubmitted(false);
      setError(null);

      if (type === 'user') {
        setUserValues(fromUser(initialData));
      } else if (type === 'team') {
        setTeamValues({
          name: initialData?.name ?? '',
          description: initialData?.description ?? '',
          campusCode: initialData?.campusCode ?? 'LIMA',
          tags: initialData?.tags ?? [],
        });
        setTeamTagsText(tagsToText(initialData?.tags));
      } else if (type === 'project') {
        setProjectValues({
          name: initialData?.name ?? '',
          description: initialData?.description ?? initialData?.executiveSummary ?? '',
          executiveSummary: initialData?.executiveSummary ?? '',
          innovationLineCode: mapIdToCode(initialData?.innovationLineId),
          campusCode: mapCampusCode(initialData?.campusCode),
          careerCode: mapCareerCode(initialData?.careerCode),
          startDate: initialData?.startDate ? initialData.startDate.slice(0, 10) : getTodayDate(),
          endDate: initialData?.endDate ? initialData.endDate.slice(0, 10) : getTodayDate(),
        });
      } else if (type === 'innovation_line') {
        setLineValues({
          code: initialData?.code ?? '',
          name: initialData?.name ?? '',
          description: initialData?.description ?? '',
        });
      } else if (type === 'event') {
        setEventValues({
          type: initialData?.type ?? '',
          name: initialData?.name ?? '',
          description: initialData?.description ?? '',
          active: initialData?.active ?? true,
        });
      } else if (type === 'stage') {
        setStageValues({
          name: initialData?.name ?? '',
          description: initialData?.description ?? '',
          startDate: initialData?.startDate ? String(initialData.startDate).slice(0, 10) : getTodayDate(),
          endDate: initialData?.endDate ? String(initialData.endDate).slice(0, 10) : getTodayDate(),
          orderIndex: initialData?.orderIndex ?? 1,
        });
      }
    }
  }, [open, type, initialData]);

  // Validation errors
  const errors = useMemo(() => {
    if (type === 'team') {
      return {
        name: submitted && !teamValues.name.trim() ? 'Ingresa un nombre.' : '',
        description: submitted && !teamValues.description.trim() ? 'Ingresa una descripción.' : '',
        campusCode: submitted && !teamValues.campusCode.trim() ? 'Ingresa una sede.' : '',
      };
    }
    if (type === 'innovation_line') {
      return {
        code: submitted && !lineValues.code.trim() ? 'Ingresa un código.' : '',
        name: submitted && !lineValues.name.trim() ? 'Ingresa un nombre.' : '',
        description: submitted && !lineValues.description.trim() ? 'Ingresa una descripción.' : '',
      };
    }
    if (type === 'stage') {
      return {
        name: submitted && !stageValues.name.trim() ? 'Ingresa un nombre para la etapa.' : '',
        startDate: submitted && !stageValues.startDate ? 'Ingresa una fecha de inicio.' : '',
        endDate: submitted && !stageValues.endDate ? 'Ingresa una fecha de fin.' : '',
      };
    }
    if (type === 'event') {
      return {
        type: submitted && !eventValues.type.trim() ? 'Ingresa un tipo de evento.' : '',
        name: submitted && !eventValues.name.trim() ? 'Ingresa un nombre.' : '',
        description: submitted && !eventValues.description.trim() ? 'Ingresa una descripción.' : '',
      };
    }
    return {};
  }, [teamValues, lineValues, stageValues, eventValues, submitted, type]);

  const hasErrors = Object.values(errors).some(Boolean);

  // Submit handler
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setError(null);

    try {
      if (type === 'user') {
        const isRoleSelectionPending = canAssignRole && isLoadingRoles;
        const shouldSelectRole = canAssignRole && roles.length > 0 && !isLoadingRoles && userValues.roleCodes.length === 0;
        if (isRoleSelectionPending || shouldSelectRole) return;

        const basePayload = {
          firstName: userValues.firstName.trim(),
          lastName: userValues.lastName.trim(),
          personalEmail: optionalText(userValues.personalEmail),
          phone: optionalText(userValues.phone),
          photoUrl: optionalText(userValues.photoUrl),
          campusCode: optionalText(userValues.campusCode),
          careerCode: optionalText(userValues.careerCode),
          areaCode: optionalText(userValues.areaCode),
          userType: userValues.userType,
        };

        const payload = isEdit
          ? { ...basePayload, status: userValues.status }
          : {
              ...basePayload,
              institutionalEmail: userValues.institutionalEmail.trim(),
              status: userValues.status,
              provider: userValues.provider,
            };

        const result = await onSubmit(payload, initialData?.id, userValues.roleCodes);
        if (result !== null) {
          onOpenChange(false);
        }
      } else if (type === 'team') {
        if (hasErrors || !teamValues.name.trim() || !teamValues.description.trim() || !teamValues.campusCode.trim()) return;

        const payload = {
          name: teamValues.name.trim(),
          description: teamValues.description.trim(),
          campusCode: teamValues.campusCode.trim().toUpperCase(),
          tags: parseTags(teamTagsText),
        };

        const result = await onSubmit(payload, initialData?.id);
        if (result !== null) {
          onOpenChange(false);
        }
      } else if (type === 'project') {
        const { name, description, executiveSummary, innovationLineCode, campusCode, careerCode, startDate, endDate } = projectValues;
        if (!name || !description || !executiveSummary || !innovationLineCode || !campusCode || !careerCode || !startDate || !endDate) return;

        if (new Date(endDate).getTime() < new Date(startDate).getTime()) {
          setError('La fecha de fin no puede ser anterior a la fecha de inicio.');
          return;
        }

        const payload = {
          name,
          description,
          executiveSummary,
          innovationLineCode,
          campusCode,
          careerCode,
          startDate,
          endDate,
          visibility: initialData?.visibility || 'PUBLIC',
        };

        const result = await onSubmit(payload, initialData?.id);
        if (result !== null) {
          onOpenChange(false);
        }
      } else if (type === 'innovation_line') {
        if (hasErrors || !lineValues.code.trim() || !lineValues.name.trim() || !lineValues.description.trim()) return;

        const payload = {
          code: lineValues.code.trim().toUpperCase(),
          name: lineValues.name.trim(),
          description: lineValues.description.trim(),
        };

        const result = await onSubmit(payload);
        if (result !== null) {
          onOpenChange(false);
        }
      } else if (type === 'event') {
        if (hasErrors || !eventValues.type.trim() || !eventValues.name.trim() || !eventValues.description.trim()) return;

        const payload = isEdit
          ? {
              name: eventValues.name.trim(),
              description: eventValues.description.trim(),
              active: eventValues.active,
            }
          : {
              type: eventValues.type.trim().toUpperCase(),
              name: eventValues.name.trim(),
              description: eventValues.description.trim(),
            };

        const result = await onSubmit(payload, initialData?.id);
        if (result !== null) {
          onOpenChange(false);
        }
      } else if (type === 'stage') {
        const { name, description, startDate, endDate, orderIndex } = stageValues;
        if (!name || !startDate || !endDate || orderIndex === undefined) return;

        if (new Date(endDate).getTime() < new Date(startDate).getTime()) {
          setError('La fecha de fin no puede ser anterior a la fecha de inicio.');
          return;
        }

        const payload = {
          name,
          description,
          startDate,
          endDate,
          orderIndex
        };

        const result = await onSubmit(payload, initialData?.id);
        if (result !== null) {
          onOpenChange(false);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Ocurrió un error inesperado al guardar los cambios.');
    }
  };

  // Header Configuration
  const modalInfo = useMemo(() => {
    switch (type) {
      case 'user':
        return {
          title: isEdit ? 'Editar usuario' : 'Nuevo usuario',
          description: isEdit
            ? 'Actualiza los datos institucionales y roles asignados sin cambiar el correo de acceso.'
            : 'Registra el perfil institucional y asigna sus roles activos para habilitar accesos.',
          sizeClass: 'max-w-[800px]',
        };
      case 'team':
        return {
          title: isEdit ? 'Editar team' : 'Crear team',
          description: 'Administra los datos base del team de colaboración institucional.',
          sizeClass: 'max-w-[680px]',
        };
      case 'project':
        return {
          title: isEdit ? 'Editar proyecto' : 'Registrar nuevo proyecto',
          description: isEdit
            ? 'Modifica los detalles del proyecto de innovación seleccionado.'
            : 'Inicia un nuevo proyecto de innovación en la plataforma del CDI.',
          sizeClass: 'max-w-xl',
        };
      case 'innovation_line':
        return {
          title: 'Crear línea de innovación',
          description: 'Registra el código, nombre y descripción que usarán los proyectos para su clasificación.',
          sizeClass: 'max-w-[620px]',
        };
      case 'event':
        return {
          title: isEdit ? 'Editar evento' : 'Crear evento de innovación',
          description: isEdit
            ? 'Actualiza el nombre, la descripción y el estado del evento. El tipo no se puede modificar una vez creado.'
            : 'Registra el tipo, nombre y descripción del evento de innovación.',
          sizeClass: 'max-w-[620px]',
        };
      case 'stage':
        return {
          title: isEdit ? 'Editar etapa del proyecto' : 'Añadir etapa del proyecto',
          description: isEdit
            ? 'Modifica los detalles de la etapa seleccionada.'
            : 'Agrega una nueva fase al cronograma de desarrollo del proyecto.',
          sizeClass: 'max-w-lg',
        };
    }
  }, [type, isEdit]);

  // Form Fields rendering
  const renderFormFields = () => {
    const inputClassName = "h-[48px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-4)] text-sm shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-accent)] focus:ring-[var(--border-accent)]/10 disabled:bg-[var(--surface-subtle)] disabled:text-[var(--text-muted)]";
    const labelClassName = "text-xs tracking-[var(--tracking-label)] text-[var(--text-muted)]";

    if (type === 'user') {
      const setField = (field: string, val: any) => {
        setUserValues((current) => ({ ...current, [field]: val }));
      };

      return (
        <div className="flex flex-col gap-[var(--space-5)]">
          <FormSection title="Datos personales" tourId="admin.users.form.identity">
            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
              <Input label="Nombre" value={userValues.firstName} labelClassName={labelClassName} className={inputClassName} placeholder="Nombres" onChange={(e) => setField('firstName', e.target.value)} required />
              <Input label="Apellido" value={userValues.lastName} labelClassName={labelClassName} className={inputClassName} placeholder="Apellidos" onChange={(e) => setField('lastName', e.target.value)} required />
              <div className="sm:col-span-2">
                <Input label="Correo institucional" value={userValues.institutionalEmail} labelClassName={labelClassName} className={inputClassName} placeholder="usuario@tecsup.edu.pe" onChange={(e) => setField('institutionalEmail', e.target.value)} disabled={isEdit} required={!isEdit} />
              </div>
              <Input label="Correo personal" value={userValues.personalEmail} labelClassName={labelClassName} className={inputClassName} placeholder="correo personal" onChange={(e) => setField('personalEmail', e.target.value)} />
              <Input label="Teléfono" value={userValues.phone} labelClassName={labelClassName} className={inputClassName} placeholder="Número de contacto" onChange={(e) => setField('phone', e.target.value)} />
            </div>
          </FormSection>

          <FormSection title="Acceso institucional" tourId="admin.users.form.access">
            <div data-modal-step className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
              <AdminUserContextFields values={userValues} setField={setField} isEdit={isEdit} />
            </div>
          </FormSection>

          {canAssignRole && (
            <div data-modal-step data-tour="admin.users.form.roles">
              <AdminUserRolePicker
                roles={roles}
                selectedRoleCodes={userValues.roleCodes}
                isLoading={isLoadingRoles}
                disabled={isSaving}
                error={rolesError}
                onChange={(roleCodes) => setField('roleCodes', roleCodes)}
              />
            </div>
          )}
        </div>
      );
    }

    if (type === 'team') {
      const setField = (field: string, val: any) => {
        setTeamValues((current) => ({ ...current, [field]: val }));
      };
      return (
        <div className="grid grid-cols-1 gap-[var(--space-4)]">
          <Input
            label="Nombre"
            value={teamValues.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="Nombre del team"
            error={errors.name}
            labelClassName="font-semibold"
            className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
          />

          <Textarea
            label="Descripción"
            value={teamValues.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="Describe el propósito del team"
            error={errors.description}
            labelClassName="font-semibold"
            className="min-h-[96px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
          />

          <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
            <AdminSelectField
              label="Sede"
              value={teamValues.campusCode}
              options={TEAM_CAMPUS_OPTIONS}
              triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
              onChange={(value) => setField('campusCode', value)}
            />
            <Input
              label="Tags"
              value={teamTagsText}
              onChange={(e) => setTeamTagsText(e.target.value)}
              placeholder="iot, semillero, prototipo"
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>
      );
    }

    if (type === 'project') {
      const setField = (field: string, val: any) => {
        setProjectValues((current) => ({ ...current, [field]: val }));
      };
      return (
        <div className="space-y-4 text-xs">
          <div data-tour="admin.projects.form.identity" className="space-y-4">
            <div data-modal-step className="space-y-1">
              <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">Nombre del Proyecto</label>
              <Input
                value={projectValues.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="Ej: EcoTech 2024 - Riego Inteligente"
                className="text-xs h-10 border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)]"
                required
              />
            </div>

            <div data-modal-step className="space-y-1">
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">Descripción</label>
              <Textarea
                value={projectValues.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="Describe el alcance, contexto y necesidad que atiende el proyecto..."
                className="min-h-[80px] border-[var(--border-default)] bg-[var(--surface-base)] text-xs placeholder:text-[var(--text-muted)] focus:border-[var(--border-accent)]"
                required
              />
            </div>

            <div data-modal-step className="space-y-1">
              <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">Resumen Ejecutivo</label>
              <Textarea
                value={projectValues.executiveSummary}
                onChange={(e) => setField('executiveSummary', e.target.value)}
                placeholder="Describe brevemente los objetivos y la solución del proyecto..."
                className="text-xs min-h-[90px] border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)] placeholder:text-[var(--text-muted)]"
                required
              />
            </div>
          </div>

          <div data-tour="admin.projects.form.context" className="space-y-4">
            <div data-modal-step className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <AdminSelectField
                label="Línea de innovación"
                value={projectValues.innovationLineCode}
                options={PROJECT_INNOVATION_LINE_OPTIONS}
                triggerClassName="h-10 rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-xs"
                labelClassName="ml-0 mb-1.5 text-[10px] tracking-[0.08em] text-[var(--text-muted)]"
                onChange={(value) => setField('innovationLineCode', value)}
              />

              <AdminSelectField
                label="Sede"
                value={projectValues.campusCode}
                options={PROJECT_CAMPUS_OPTIONS}
                triggerClassName="h-10 rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-xs"
                labelClassName="ml-0 mb-1.5 text-[10px] tracking-[0.08em] text-[var(--text-muted)]"
                onChange={(value) => setField('campusCode', value)}
              />
            </div>

            <div data-modal-step className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">Fecha de inicio</label>
                <Input
                  type="date"
                  value={projectValues.startDate}
                  onChange={(e) => setField('startDate', e.target.value)}
                  className="h-10 border-[var(--border-default)] bg-[var(--surface-base)] text-xs focus:border-[var(--border-accent)]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">Fecha de fin</label>
                <Input
                  type="date"
                  value={projectValues.endDate}
                  onChange={(e) => setField('endDate', e.target.value)}
                  min={projectValues.startDate}
                  className="h-10 border-[var(--border-default)] bg-[var(--surface-base)] text-xs focus:border-[var(--border-accent)]"
                  required
                />
              </div>
            </div>

            <AdminSelectField
              label="Carrera académica"
              value={projectValues.careerCode}
              options={PROJECT_CAREER_OPTIONS}
              triggerClassName="h-10 rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-xs"
              labelClassName="ml-0 mb-1.5 text-[10px] tracking-[0.08em] text-[var(--text-muted)]"
              onChange={(value) => setField('careerCode', value)}
            />
          </div>
        </div>
      );
    }

    if (type === 'innovation_line') {
      const setField = (field: string, val: any) => {
        setLineValues((current) => ({ ...current, [field]: val }));
      };
      return (
        <div className="grid grid-cols-1 gap-[var(--space-4)]">
          <div data-modal-step>
            <Input
              label="Código"
              value={lineValues.code}
              onChange={(e) => setField('code', e.target.value)}
              placeholder="Ej: SOSTENIBILIDAD"
              error={errors.code}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div data-modal-step>
            <Input
              label="Nombre"
              value={lineValues.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="Nombre de la línea"
              error={errors.name}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div data-modal-step>
            <Textarea
              label="Descripción"
              value={lineValues.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Describe el alcance de esta línea de innovación"
              error={errors.description}
              labelClassName="font-semibold"
              className="min-h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] py-[var(--space-3)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>
      );
    }

    if (type === 'event') {
      const setField = (field: string, val: any) => {
        setEventValues((current) => ({ ...current, [field]: val }));
      };
      return (
        <div className="grid grid-cols-1 gap-[var(--space-4)]">
          <div data-modal-step>
            <AdminSelectField
              label="Tipo"
              value={eventValues.type}
              options={EVENT_TYPE_OPTIONS}
              onChange={(value) => setField('type', value)}
              disabled={isEdit}
              placeholder="Selecciona un tipo"
              labelClassName="font-semibold"
              triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
            />
            {errors.type && <p className="mt-1 text-[length:var(--text-xs)] font-bold text-[var(--color-danger)]">{errors.type}</p>}
          </div>

          <div data-modal-step>
            <Input
              label="Nombre"
              value={eventValues.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="Nombre del evento"
              error={errors.name}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          {isEdit && (
            <div data-modal-step className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-4)] py-[var(--space-3)] shadow-[var(--shadow-xs)]">
              <div>
                <p className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Evento activo</p>
                <p className="text-xs text-[var(--text-muted)]">Los eventos inactivos no aceptan nuevas ediciones.</p>
              </div>
              <Switch checked={eventValues.active} onChange={(value) => setField('active', value)} />
            </div>
          )}

          <div data-modal-step>
            <Textarea
              label="Descripción"
              value={eventValues.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Describe el evento de innovación"
              error={errors.description}
              labelClassName="font-semibold"
              className="min-h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] py-[var(--space-3)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>
      );
    }

    if (type === 'stage') {
      const setField = (field: string, val: any) => {
        setStageValues((current) => ({ ...current, [field]: val }));
      };

      const projStart = initialData?.projectStartDate;
      const projEnd = initialData?.projectEndDate;

      const startDateLabel = projStart 
        ? `Fecha de inicio (Proyecto: ${formatDateEs(projStart)})`
        : 'Fecha de inicio';

      const endDateLabel = projEnd
        ? `Fecha de fin (Proyecto: ${formatDateEs(projEnd)})`
        : 'Fecha de fin';

      return (
        <div className="space-y-4 text-xs">
          <div data-modal-step className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">
              Nombre de la etapa
            </label>
            <Input
              value={stageValues.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="Ej: Diseño UX/UI"
              error={errors.name}
              className="text-xs h-10 border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)]"
              required
            />
          </div>

          <div data-modal-step className="space-y-1">
            <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">
              Descripción de la etapa
            </label>
            <Textarea
              value={stageValues.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Describa brevemente qué se realizará en esta etapa..."
              className="min-h-[80px] border-[var(--border-default)] bg-[var(--surface-base)] text-xs placeholder:text-[var(--text-muted)] focus:border-[var(--border-accent)]"
            />
          </div>

          <div data-modal-step className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">
                {startDateLabel}
              </label>
              <Input
                type="date"
                value={stageValues.startDate}
                onChange={(e) => setField('startDate', e.target.value)}
                error={errors.startDate}
                className="h-10 border-[var(--border-default)] bg-[var(--surface-base)] text-xs focus:border-[var(--border-accent)]"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">
                {endDateLabel}
              </label>
              <Input
                type="date"
                value={stageValues.endDate}
                onChange={(e) => setField('endDate', e.target.value)}
                min={stageValues.startDate}
                error={errors.endDate}
                className="h-10 border-[var(--border-default)] bg-[var(--surface-base)] text-xs focus:border-[var(--border-accent)]"
                required
              />
            </div>
          </div>

          <div data-modal-step className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">
              Índice de orden
            </label>
            <Input
              type="number"
              min={1}
              value={stageValues.orderIndex}
              onChange={(e) => setField('orderIndex', parseInt(e.target.value) || 1)}
              className="text-xs h-10 border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)]"
              required
            />
          </div>
        </div>
      );
    }

    return null;
  };

  const isRoleSelectionPending = type === 'user' && canAssignRole && isLoadingRoles;
  const shouldSelectRole = type === 'user' && canAssignRole && roles.length > 0 && !isLoadingRoles && userValues.roleCodes.length === 0;

  // Footer Submit labels & icons
  const submitInfo = useMemo(() => {
    let label = isEdit ? 'Guardar cambios' : 'Crear';
    let IconComponent = isEdit ? Save : Plus;

    if (type === 'user') {
      label = isEdit ? 'Guardar cambios' : 'Crear usuario';
      IconComponent = isEdit ? Save : UserPlus;
    } else if (type === 'team') {
      label = isEdit ? 'Guardar team' : 'Crear team';
      IconComponent = isEdit ? Save : Plus;
    } else if (type === 'project') {
      label = isEdit ? 'Guardar Cambios' : 'Registrar Proyecto';
      IconComponent = isEdit ? Save : Plus;
    } else if (type === 'innovation_line') {
      label = 'Crear línea';
      IconComponent = Plus;
    } else if (type === 'event') {
      label = isEdit ? 'Guardar evento' : 'Crear evento';
      IconComponent = isEdit ? Save : Plus;
    } else if (type === 'stage') {
      label = isEdit ? 'Guardar Cambios' : 'Añadir Etapa';
      IconComponent = isEdit ? Save : Plus;
    }

    return { label, IconComponent };
  }, [type, isEdit]);

  const { title, description: modalDesc, sizeClass } = modalInfo;
  const { label: submitLabel, IconComponent: SubmitIcon } = submitInfo;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <FormModalShell
        title={title}
        description={modalDesc}
        className={sizeClass}
        bodyClassName="p-0"
      >
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          {error && (
            <div data-modal-step className="px-[var(--space-5)] pt-[var(--space-4)]">
              <FeedbackAlert type="error" message={error} onDismiss={() => setError(null)} />
            </div>
          )}

          <div className={`min-h-0 flex-1 overflow-y-auto ${isCompact ? 'p-[var(--space-4)]' : 'p-[var(--space-5)]'}`}>
            {renderFormFields()}
          </div>

          {shouldSelectRole && (
            <p data-modal-step className="border-t border-[var(--border-default)] bg-[var(--color-danger-bg)] px-[var(--space-5)] py-[var(--space-3)] text-xs font-bold text-[var(--color-danger)]">
              Selecciona al menos un rol para guardar el usuario.
            </p>
          )}

          <div data-modal-step data-tour={type === 'user' ? 'admin.users.form.submit' : type === 'project' ? 'admin.projects.form.submit' : undefined} className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-5)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-end">
            <CancelButton
              onClick={() => onOpenChange(false)}
              className="h-9 px-4 text-xs font-bold shadow-none"
              disabled={isSaving}
              size="sm"
            />
            <Button
              type="submit"
              variant="navy"
              disabled={isSaving || isRoleSelectionPending || shouldSelectRole}
              className="h-9 border border-[var(--border-brand)] px-4 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
            >
              <SubmitIcon size={16} aria-hidden="true" />
              {isSaving ? 'Guardando...' : submitLabel}
            </Button>
          </div>
        </form>
      </FormModalShell>
    </Modal>
  );
}
