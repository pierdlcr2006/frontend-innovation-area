import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { CancelButton } from '../ui/CancelButton';
import type { CreateCallPayload } from '@application/dtos';

interface CreateCallModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isSaving: boolean;
  onSubmit: (payload: CreateCallPayload) => Promise<unknown>;
}

const TODAY = new Date().toISOString().slice(0, 10);
const textareaClass = 'mt-1.5 w-full resize-none rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] text-[length:var(--text-sm)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--color-accent-500)] focus:ring-2 focus:ring-[var(--color-accent-500)]/15';
const labelClass = 'ml-1 text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]';

const emptyValues = { title: '', startDate: TODAY, endDate: TODAY, description: '', rules: '', requirements: '', maxTeamSize: '' };

export function CreateCallModal({ open, onOpenChange, isSaving, onSubmit }: CreateCallModalProps) {
  const [values, setValues] = useState(emptyValues);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) { setValues(emptyValues); setSubmitted(false); }
  }, [open]);

  const setField = (field: keyof typeof values, value: string) => setValues((c) => ({ ...c, [field]: value }));
  const endBeforeStart = new Date(values.endDate).getTime() < new Date(values.startDate).getTime();
  const errors = {
    title: submitted && !values.title.trim() ? 'Ingresa un título.' : '',
    endDate: submitted && endBeforeStart ? 'La fecha de fin no puede ser anterior a la de inicio.' : '',
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!values.title.trim() || endBeforeStart) return;
    const payload: CreateCallPayload = {
      title: values.title.trim(),
      startDate: values.startDate,
      endDate: values.endDate,
      ...(values.description.trim() ? { description: values.description.trim() } : {}),
      ...(values.rules.trim() ? { rules: values.rules.trim() } : {}),
      ...(values.requirements.trim() ? { requirements: values.requirements.trim() } : {}),
      ...(values.maxTeamSize && Number(values.maxTeamSize) > 0 ? { maxTeamSize: Number(values.maxTeamSize) } : {}),
    };
    const result = await onSubmit(payload);
    if (result !== null) onOpenChange(false);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[640px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">Crear convocatoria</ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Se crea como borrador. Luego podrás abrirla para recibir postulaciones.
          </ModalDescription>
        </ModalHeader>

        <form onSubmit={handleSubmit} className="flex max-h-[70vh] flex-col overflow-y-auto custom-scrollbar-minimal">
          <div className="grid grid-cols-1 gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-5)] sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input label="Título" value={values.title} onChange={(e) => setField('title', e.target.value)} error={errors.title} placeholder="Convocatoria…" labelClassName="font-semibold" className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]" />
            </div>
            <Input label="Fecha de inicio" type="date" value={values.startDate} onChange={(e) => setField('startDate', e.target.value)} labelClassName="font-semibold" className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]" />
            <Input label="Fecha de fin" type="date" value={values.endDate} onChange={(e) => setField('endDate', e.target.value)} error={errors.endDate} labelClassName="font-semibold" className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]" />
            <Input label="Tamaño máx. de equipo" type="number" min={1} value={values.maxTeamSize} onChange={(e) => setField('maxTeamSize', e.target.value)} placeholder="Opcional" labelClassName="font-semibold" className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]" />
            <div className="sm:col-span-2">
              <label className={labelClass}>Descripción</label>
              <textarea value={values.description} onChange={(e) => setField('description', e.target.value)} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Reglas</label>
              <textarea value={values.rules} onChange={(e) => setField('rules', e.target.value)} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Requisitos</label>
              <textarea value={values.requirements} onChange={(e) => setField('requirements', e.target.value)} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>
          </div>
          <div className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-end">
            <CancelButton type="button" onClick={() => onOpenChange(false)}>Cancelar</CancelButton>
            <Button type="submit" variant="navy" disabled={isSaving} className="min-h-11 gap-2 rounded-full px-6 normal-case">
              <Plus size={16} aria-hidden="true" />
              {isSaving ? 'Creando...' : 'Crear convocatoria'}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
