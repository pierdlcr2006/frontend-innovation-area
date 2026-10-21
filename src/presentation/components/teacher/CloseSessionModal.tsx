import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { FormModalShell } from '../ui/FormModalShell';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Textarea';

interface CloseSessionModalProps {
  open: boolean;
  isSaving: boolean;
  error?: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (minutesText: string, agreements?: string) => Promise<void>;
}

// El backend exige el acta (MENTOR_SESSION_MINUTES_REQUIRED) para finalizar la sesión.
export function CloseSessionModal({ open, isSaving, error, onOpenChange, onSubmit }: CloseSessionModalProps) {
  const [minutes, setMinutes] = useState('');
  const [agreements, setAgreements] = useState('');

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <FormModalShell
        title="Cerrar sesión de asesoría"
        description="Registra el acta de lo conversado. Una sesión cerrada ya no puede modificarse."
        className="max-w-[560px]"
        footer={
          <div className="flex justify-end gap-[var(--space-2)]">
            <Button variant="ghost" className="min-h-11" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button variant="navy" className="min-h-11" disabled={!minutes.trim() || isSaving}
              onClick={async () => { await onSubmit(minutes.trim(), agreements.trim() || undefined); setMinutes(''); setAgreements(''); }}>
              Cerrar sesión
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-[var(--space-4)]">
          {error && <p role="alert" className="rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] p-[var(--space-3)] text-[length:var(--text-sm)] text-[var(--color-danger)]">{error}</p>}
          <Textarea label="Acta" rows={5} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
          <Textarea label="Acuerdos (opcional)" rows={3} value={agreements} onChange={(e) => setAgreements(e.target.value)} />
        </div>
      </FormModalShell>
    </Modal>
  );
}
