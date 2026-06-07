import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { CancelButton } from '../ui/CancelButton';
import type { CreateChallengePayload } from '@application/dtos';

interface CreateChallengeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isSaving: boolean;
  onSubmit: (payload: CreateChallengePayload) => Promise<unknown>;
}

const textareaClass = 'mt-1.5 w-full resize-none rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] text-[length:var(--text-sm)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--color-accent-500)] focus:ring-2 focus:ring-[var(--color-accent-500)]/15';
const labelClass = 'ml-1 text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]';
const inputClass = 'h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]';

const emptyValues = { title: '', problemStatement: '', description: '', expectedOutcome: '', sponsor: '', innovationLineCode: '' };

export function CreateChallengeModal({ open, onOpenChange, isSaving, onSubmit }: CreateChallengeModalProps) {
  const [values, setValues] = useState(emptyValues);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) { setValues(emptyValues); setSubmitted(false); }
  }, [open]);

  const setField = (field: keyof typeof values, value: string) => setValues((c) => ({ ...c, [field]: value }));
  const errors = {
    title: submitted && !values.title.trim() ? 'Ingresa un título.' : '',
    problemStatement: submitted && !values.problemStatement.trim() ? 'Describe el problema a resolver.' : '',
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!values.title.trim() || !values.problemStatement.trim()) return;
    const payload: CreateChallengePayload = {
      title: values.title.trim(),
      problemStatement: values.problemStatement.trim(),
      ...(values.description.trim() ? { description: values.description.trim() } : {}),
      ...(values.expectedOutcome.trim() ? { expectedOutcome: values.expectedOutcome.trim() } : {}),
      ...(values.sponsor.trim() ? { sponsor: values.sponsor.trim() } : {}),
      ...(values.innovationLineCode.trim() ? { innovationLineCode: values.innovationLineCode.trim() } : {}),
    };
    const result = await onSubmit(payload);
    if (result !== null) onOpenChange(false);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[640px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">Crear reto</ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Se crea como borrador. Luego podrás abrirlo para recibir postulaciones.
          </ModalDescription>
        </ModalHeader>

        <form onSubmit={handleSubmit} className="flex max-h-[70vh] flex-col overflow-y-auto custom-scrollbar-minimal">
          <div className="grid grid-cols-1 gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-5)] sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input label="Título" value={values.title} onChange={(e) => setField('title', e.target.value)} error={errors.title} placeholder="Reto…" labelClassName="font-semibold" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Problema a resolver</label>
              <textarea value={values.problemStatement} onChange={(e) => setField('problemStatement', e.target.value)} rows={3} placeholder="¿Qué problema busca resolver el reto?" className={textareaClass} />
              {errors.problemStatement && <p className="ml-1 mt-1 text-xs font-semibold text-[var(--color-danger-600)]">{errors.problemStatement}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Descripción</label>
              <textarea value={values.description} onChange={(e) => setField('description', e.target.value)} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Resultado esperado</label>
              <textarea value={values.expectedOutcome} onChange={(e) => setField('expectedOutcome', e.target.value)} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>
            <Input label="Sponsor" value={values.sponsor} onChange={(e) => setField('sponsor', e.target.value)} placeholder="Opcional" labelClassName="font-semibold" className={inputClass} />
            <Input label="Código de línea de innovación" value={values.innovationLineCode} onChange={(e) => setField('innovationLineCode', e.target.value)} placeholder="Opcional" labelClassName="font-semibold" className={inputClass} />
          </div>
          <div className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-end">
            <CancelButton type="button" onClick={() => onOpenChange(false)}>Cancelar</CancelButton>
            <Button type="submit" variant="navy" disabled={isSaving} className="min-h-11 gap-2 rounded-full px-6 normal-case">
              <Plus size={16} aria-hidden="true" />
              {isSaving ? 'Creando...' : 'Crear reto'}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
