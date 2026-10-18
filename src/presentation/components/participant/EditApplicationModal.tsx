import { useEffect, useState } from 'react';
import { Save, FileText } from 'lucide-react';
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { CancelButton } from '../ui/CancelButton';
import { Loading } from '../ui/Spinner';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { AdminSelectField } from '../admin/AdminSelectField';
import { MemberPicker } from './MemberPicker';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { ApplicationSummary } from '@domain';
import type { UpdateApplicationInput } from '@application/dtos';

interface EditApplicationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application: ApplicationSummary | null;
  isSaving: boolean;
  onSubmit: (applicationId: string, input: UpdateApplicationInput) => Promise<unknown>;
  // Tamaño máximo del equipo, resuelto desde las reglas de la convocatoria.
  maxTeamSize?: number | null;
}

const CAMPUS_OPTIONS = [
  { value: 'LIMA', label: 'Lima' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];

const textareaClass = 'mt-1.5 w-full resize-none rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] text-[length:var(--text-sm)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--color-accent-500)] focus:ring-2 focus:ring-[var(--color-accent-500)]/15';
const labelClass = 'ml-1 text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]';
const inputClass = 'h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]';

const emptyValues = { title: '', problem: '', solution: '', expectedImpact: '', campusCode: 'LIMA', careerCode: '' };

export function EditApplicationModal({ open, onOpenChange, application, isSaving, onSubmit, maxTeamSize }: EditApplicationModalProps) {
  const [values, setValues] = useState(emptyValues);
  const [members, setMembers] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Prefill desde el detalle propio al abrir: GET /v1/applications/me/{applicationId}.
  useEffect(() => {
    if (!open || !application) return undefined;
    const controller = new AbortController();
    setIsLoading(true);
    setSubmitted(false);
    setLoadError(null);
    // No usar `getById`: exige APPLICATION_REVIEW (detalle de admin), no el propio.
    container.applications.getMyById
      .execute(application.id, controller.signal)
      .then((detail) => {
        setValues({
          title: detail.title ?? '',
          problem: detail.problem ?? '',
          solution: detail.solution ?? '',
          expectedImpact: detail.expectedImpact ?? '',
          campusCode: detail.campusCode ?? 'LIMA',
          careerCode: detail.careerCode ?? '',
        });
        // El backend reincorpora al postulante automáticamente; si lo enviamos
        // de nuevo en `members` viola la restricción única (application_id,user_id).
        setMembers(detail.members.map((m) => m.userId).filter((uid) => uid !== detail.applicantUserId));
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setLoadError(err instanceof ApiClientError && err.message ? err.message : 'No se pudieron cargar los datos de la postulación.');
      })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [open, application]);

  const setField = (field: keyof typeof values, value: string) => setValues((c) => ({ ...c, [field]: value }));

  const errors = {
    title: submitted && !values.title.trim() ? 'Ingresa un título.' : '',
    solution: submitted && !values.solution.trim() ? 'Describe la solución.' : '',
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!application) return;
    setSubmitted(true);
    if (!values.title.trim() || !values.solution.trim()) return;

    const input: UpdateApplicationInput = {
      title: values.title.trim(),
      solution: values.solution.trim(),
      campusCode: values.campusCode,
      ...(values.problem.trim() ? { problem: values.problem.trim() } : {}),
      ...(values.expectedImpact.trim() ? { expectedImpact: values.expectedImpact.trim() } : {}),
      ...(values.careerCode.trim() ? { careerCode: values.careerCode.trim() } : {}),
      ...(members.length ? { members } : {}),
    };
    const result = await onSubmit(application.id, input);
    if (result !== null) onOpenChange(false);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[640px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">Editar postulación</ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Puedes editar mientras la postulación esté enviada u observada.
          </ModalDescription>
        </ModalHeader>

        {isLoading ? (
          <div className="px-[var(--space-6)] py-[var(--space-10)]"><Loading message="Cargando postulación..." /></div>
        ) : (
          <form onSubmit={handleSubmit} className="flex max-h-[70vh] flex-col overflow-y-auto custom-scrollbar-minimal">
            <div className="grid grid-cols-1 gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-5)] sm:grid-cols-2">
              {loadError && (
                <div className="sm:col-span-2">
                  <FeedbackAlert type="error" message={loadError} />
                </div>
              )}
              <div className="sm:col-span-2">
                <Input label="Título" value={values.title} onChange={(e) => setField('title', e.target.value)} error={errors.title} labelClassName="font-semibold" className={inputClass} />
              </div>
              <AdminSelectField label="Sede" value={values.campusCode} options={CAMPUS_OPTIONS} onChange={(v) => setField('campusCode', v)} triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)]" labelClassName="font-semibold" />
              <Input label="Carrera" value={values.careerCode} onChange={(e) => setField('careerCode', e.target.value)} placeholder="Opcional" labelClassName="font-semibold" className={inputClass} />
              <div className="sm:col-span-2">
                <label className={labelClass}>Problema</label>
                <textarea value={values.problem} onChange={(e) => setField('problem', e.target.value)} rows={2} placeholder="Opcional" className={textareaClass} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Solución</label>
                <textarea value={values.solution} onChange={(e) => setField('solution', e.target.value)} rows={3} placeholder="Describe tu solución" className={textareaClass} />
                {errors.solution && <p className="ml-1 mt-1 text-[length:var(--text-xs)] font-bold text-[var(--color-danger)]">{errors.solution}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Impacto esperado</label>
                <textarea value={values.expectedImpact} onChange={(e) => setField('expectedImpact', e.target.value)} rows={2} placeholder="Opcional" className={textareaClass} />
              </div>

              {/* Documento: preparado para cuando el endpoint soporte reemplazarlo. */}
              <div className="sm:col-span-2">
                <label className={labelClass}>Documento de propuesta</label>
                <div className="mt-1.5 flex w-full items-center gap-3 rounded-[var(--radius-md)] border border-dashed border-[var(--border-default)] bg-[var(--surface-subtle)]/30 px-[var(--space-4)] py-[var(--space-4)] opacity-60">
                  <FileText size={20} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  <span className="text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">El reemplazo del documento estará disponible próximamente.</span>
                </div>
              </div>

              <div className="sm:col-span-2">
                {application && <MemberPicker editionId={application.eventEditionId ?? ''} value={members} onChange={setMembers} maxMembers={maxTeamSize} />}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-end">
              <CancelButton type="button" onClick={() => onOpenChange(false)}>Cancelar</CancelButton>
              <Button type="submit" variant="navy" disabled={isSaving} className="min-h-11 gap-2 rounded-full px-6 normal-case">
                <Save size={16} aria-hidden="true" />
                {isSaving ? 'Guardando...' : 'Guardar cambios'}
              </Button>
            </div>
          </form>
        )}
      </ModalContent>
    </Modal>
  );
}
