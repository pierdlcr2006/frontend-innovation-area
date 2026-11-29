import { ApplicationTeamPicker } from '@presentation/components/participant/ApplicationTeamPicker';
import type { ApplicationDocumentRequirement } from '@domain';
import { useEffect, useRef, useState } from 'react';
import { Send, FileText } from 'lucide-react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
} from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { CancelButton } from '../ui/CancelButton';
import { AdminSelectField } from '../admin/AdminSelectField';
import { MemberPicker } from './MemberPicker';
import type { SubmitEditionApplicationInput } from '@application/dtos';

interface PostulacionFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editionId: string;
  editionName: string;
  isSaving: boolean;
  onSubmit: (input: SubmitEditionApplicationInput) => Promise<unknown>;
  // Tamaño máximo del equipo, resuelto desde las reglas de la convocatoria.
  maxTeamSize?: number | null;
  useExistingTeams?: boolean;
  referral?: boolean;
  documentRequirement?: ApplicationDocumentRequirement;
  submissionError?: string | null;
}

const CAMPUS_OPTIONS = [
  { value: 'LIMA', label: 'Lima' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];

const textareaClass = 'mt-1.5 w-full resize-none rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] text-[length:var(--text-sm)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--color-accent-500)] focus:ring-2 focus:ring-[var(--color-accent-500)]/15';
const labelClass = 'ml-1 text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]';

const emptyValues = { title: '', problem: '', solution: '', expectedImpact: '', campusCode: 'LIMA', careerCode: '' };

export function PostulacionFormModal({ open, onOpenChange, editionId, editionName, isSaving, onSubmit, maxTeamSize, useExistingTeams = false, documentRequirement, referral = false, submissionError }: PostulacionFormModalProps) {
  const [values, setValues] = useState(emptyValues);
  const [file, setFile] = useState<File | null>(null);
  const [members, setMembers] = useState<string[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>();
  const [teamBlocked, setTeamBlocked] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setValues(emptyValues);
      setFile(null);
      setMembers([]);
      setSelectedTeamId(undefined);
      setSubmitted(false);
      setTeamBlocked(false);
    }
  }, [open]);

  const setField = (field: keyof typeof values, value: string) => setValues((c) => ({ ...c, [field]: value }));

  const extensions = documentRequirement?.allowedExtensions ?? (referral ? ['pdf', 'docx'] : []);
  const maxSize = documentRequirement?.maxFileSizeBytes ?? (referral ? 10_485_760 : undefined);
  const formats = extensions.map((extension) => extension.toUpperCase()).join(', ');
  const fileHint = [formats, maxSize ? `máx. ${Number((maxSize / 1_048_576).toFixed(2))} MB` : ''].filter(Boolean).join(' · ');
  const invalidFile = file && ((extensions.length > 0 && !extensions.some((extension) =>
    file.name.toLowerCase().endsWith(`.${extension.toLowerCase()}`))) || (maxSize !== undefined && file.size > maxSize));

  const errors = {
    title: submitted && !values.title.trim() ? 'Ingresa un título.' : '',
    solution: submitted && !values.solution.trim() ? 'Describe la solución.' : '',
    file: submitted && !file ? 'Adjunta el documento de propuesta.' : invalidFile ? `Selecciona un archivo válido (${fileHint}).` : '',
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (teamBlocked) return;
    setSubmitted(true);
    if (!values.title.trim() || !values.solution.trim() || !file || errors.file || (referral && !members.length)) return;

    const input: SubmitEditionApplicationInput = {
      title: values.title.trim(),
      solution: values.solution.trim(),
      campusCode: values.campusCode,
      ...(values.problem.trim() ? { problem: values.problem.trim() } : {}),
      ...(values.expectedImpact.trim() ? { expectedImpact: values.expectedImpact.trim() } : {}),
      ...(values.careerCode.trim() ? { careerCode: values.careerCode.trim() } : {}),
      ...(selectedTeamId ? { teamId: selectedTeamId } : members.length ? { members } : {}),
      file,
    };
    const result = await onSubmit(input);
    if (result !== null) onOpenChange(false);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[640px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">{referral ? 'Referir proyecto' : 'Postular a la convocatoria'}</ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Completa tu propuesta para <span className="font-bold text-[var(--text-primary)]">{editionName}</span> y adjunta el documento.
          </ModalDescription>
        </ModalHeader>

        <form onSubmit={handleSubmit} className="flex max-h-[70vh] flex-col overflow-y-auto custom-scrollbar-minimal">
          <div className="grid grid-cols-1 gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-5)] sm:grid-cols-2">
            {submissionError && <p role="alert" className="text-sm text-[var(--color-danger)] sm:col-span-2">{submissionError}</p>}
            <div className="sm:col-span-2">
              <Input
                label="Título"
                aria-label="Título"
                maxLength={referral ? 180 : undefined}
                value={values.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="Título de tu propuesta"
                error={errors.title}
                labelClassName="font-semibold"
                className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
              />
            </div>

            <AdminSelectField
              label="Sede"
              value={values.campusCode}
              options={CAMPUS_OPTIONS}
              onChange={(value) => setField('campusCode', value)}
              triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
              labelClassName="font-semibold"
            />
            <Input
              label="Carrera"
              value={values.careerCode}
              onChange={(e) => setField('careerCode', e.target.value)}
              placeholder="Opcional"
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
            />

            <div className="sm:col-span-2">
              <label className={labelClass}>Problema</label>
              <textarea value={values.problem} onChange={(e) => setField('problem', e.target.value)} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Solución</label>
              <textarea aria-label="Solución" maxLength={referral ? 3000 : undefined} value={values.solution} onChange={(e) => setField('solution', e.target.value)} rows={3} placeholder="Describe tu solución" className={textareaClass} />
              {errors.solution && <p className="ml-1 mt-1 text-[length:var(--text-xs)] font-bold text-[var(--color-danger)]">{errors.solution}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Impacto esperado</label>
              <textarea value={values.expectedImpact} onChange={(e) => setField('expectedImpact', e.target.value)} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Documento de propuesta</label>
              <input ref={inputRef} type="file" aria-label="Documento de propuesta" accept={extensions.map((extension) => `.${extension}`).join(',') || undefined} onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="mt-1.5 flex w-full items-center gap-3 rounded-[var(--radius-md)] border border-dashed border-[var(--border-default)] bg-[var(--surface-subtle)]/40 px-[var(--space-4)] py-[var(--space-4)] text-left transition-colors hover:bg-[var(--surface-subtle)]/70"
              >
                <FileText size={20} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block truncate text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">{file ? file.name : 'Seleccionar archivo...'}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">{file ? `${(file.size / 1024).toFixed(0)} KB` : fileHint || 'Adjuntar documento'}</span>
                </span>
              </button>
              {errors.file && <p className="ml-1 mt-1 text-[length:var(--text-xs)] font-bold text-[var(--color-danger)]">{errors.file}</p>}
            </div>

            <div className="sm:col-span-2">
              {open && (useExistingTeams
                ? <ApplicationTeamPicker maxTeamSize={maxTeamSize} onChange={setSelectedTeamId} onBlocked={setTeamBlocked} />
                : <MemberPicker editionId={editionId} value={members} onChange={setMembers} maxMembers={maxTeamSize} externalApplicant={referral} />)}
              {referral && submitted && !members.length && <p role="alert" className="text-sm text-[var(--color-danger)]">Selecciona al menos un estudiante.</p>}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-end">
            <CancelButton className="mentor-raised-action" type="button" disabled={isSaving} onClick={() => onOpenChange(false)}>Cancelar</CancelButton>
            <Button type="submit" variant="navy" disabled={isSaving || teamBlocked} className="mentor-raised-action mentor-raised-action--navy min-h-11 gap-2 px-6 normal-case">
              <Send size={16} aria-hidden="true" />
              {isSaving ? 'Enviando...' : referral ? 'Enviar referido' : 'Enviar postulación'}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
