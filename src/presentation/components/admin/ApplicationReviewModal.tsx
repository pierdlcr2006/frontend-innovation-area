import { useEffect, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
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
import { AdminSelectField } from './AdminSelectField';
import type { ApplicationSummary } from '@domain';
import type { ReviewApplicationInput } from '@application/dtos';

interface ApplicationReviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application: ApplicationSummary | null;
  isSaving: boolean;
  onSubmit: (input: ReviewApplicationInput) => Promise<unknown>;
}

// Decisiones del flujo de revisión (el backend exige permisos extra para
// ACCEPTED/REJECTED).
const DECISION_OPTIONS = [
  { value: 'UNDER_REVIEW', label: 'Marcar en revisión' },
  { value: 'PRE_SELECTED', label: 'Preseleccionar' },
  { value: 'ACCEPTED', label: 'Aceptar' },
  { value: 'REJECTED', label: 'Rechazar' },
];

export function ApplicationReviewModal({ open, onOpenChange, application, isSaving, onSubmit }: ApplicationReviewModalProps) {
  const [decision, setDecision] = useState('UNDER_REVIEW');
  const [score, setScore] = useState('');
  const [comments, setComments] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setDecision('UNDER_REVIEW');
      setScore('');
      setComments('');
      setSubmitted(false);
    }
  }, [open]);

  const scoreNum = score === '' ? undefined : Number(score);
  const scoreError = submitted && scoreNum !== undefined && (Number.isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100)
    ? 'El puntaje debe estar entre 0 y 100.'
    : '';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (scoreError) return;

    const input: ReviewApplicationInput = {
      decision,
      ...(scoreNum !== undefined ? { score: scoreNum } : {}),
      ...(comments.trim() ? { comments: comments.trim() } : {}),
    };
    const result = await onSubmit(input);
    if (result !== null) onOpenChange(false);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[560px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="inline-flex items-center gap-2 text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            <ClipboardCheck size={20} aria-hidden="true" />
            Revisar postulación
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Registra la decisión sobre
            {application ? <span className="font-bold text-[var(--text-primary)]"> {application.title}</span> : ' la postulación'}.
          </ModalDescription>
        </ModalHeader>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="grid grid-cols-1 gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-5)] sm:grid-cols-2">
            <div className="sm:col-span-2">
              <AdminSelectField
                label="Decisión"
                value={decision}
                options={DECISION_OPTIONS}
                onChange={(value) => setDecision(value)}
                triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
                labelClassName="font-semibold"
              />
            </div>

            <Input
              label="Puntaje (0-100)"
              type="number"
              min={0}
              max={100}
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="Opcional"
              error={scoreError}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
            />

            <div className="sm:col-span-2">
              <label className="ml-1 text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
                Comentarios
              </label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={4}
                placeholder="Observaciones de la revisión (opcional)"
                className="mt-1.5 w-full resize-none rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] text-[length:var(--text-sm)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--color-accent-500)] focus:ring-2 focus:ring-[var(--color-accent-500)]/15"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-end">
            <CancelButton type="button" onClick={() => onOpenChange(false)}>
              Cancelar
            </CancelButton>
            <Button type="submit" variant="navy" disabled={isSaving} className="min-h-11 gap-2 rounded-full px-6 normal-case">
              {isSaving ? 'Guardando...' : 'Registrar revisión'}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
