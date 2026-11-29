import { useEffect, useState } from 'react';
import { Modal } from '../../ui/Modal';
import { FormModalShell } from '../../ui/FormModalShell';
import { Input } from '../../ui/Input';
import { Textarea } from '../../ui/Textarea';
import { Switch } from '../../ui/Switch';
import { Button } from '../../ui/Button';
import { CancelButton } from '../../ui/CancelButton';
import type { InnovationLine } from '@domain';
import type { UpdateInnovationLinePayload } from '@application/dtos';

interface InnovationLineEditModalProps {
  line: InnovationLine | null;
  isSaving: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (lineId: string, payload: UpdateInnovationLinePayload) => Promise<boolean>;
}

// El código identifica la línea en proyectos y convocatorias, por eso no se edita.
export function InnovationLineEditModal({ line, isSaving, onOpenChange, onSubmit }: InnovationLineEditModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!line) return;
    setName(line.name);
    setDescription(line.description ?? '');
    setActive(line.active);
    setSubmitted(false);
  }, [line]);

  const nameError = submitted && !name.trim() ? 'Ingresa un nombre.' : undefined;
  const descriptionError = submitted && !description.trim() ? 'Ingresa una descripción.' : undefined;

  const handleSubmit = async () => {
    setSubmitted(true);
    if (!line || !name.trim() || !description.trim()) return;
    const ok = await onSubmit(line.id, { name: name.trim(), description: description.trim(), active });
    if (ok) onOpenChange(false);
  };

  return (
    <Modal open={Boolean(line)} onOpenChange={onOpenChange}>
      <FormModalShell
          title="Editar línea de innovación"
          description={line ? `Código ${line.code} · el código no se puede cambiar.` : undefined}
          className="max-w-[560px]"
          footer={(
            <div className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:justify-end">
              <CancelButton type="button" onClick={() => onOpenChange(false)}>Cancelar</CancelButton>
              <Button type="button" variant="navy" disabled={isSaving} onClick={() => void handleSubmit()} className="min-h-11 rounded-full px-6 normal-case">
                {isSaving ? 'Guardando…' : 'Guardar cambios'}
              </Button>
            </div>
          )}
        >
          <div className="flex flex-col gap-[var(--space-4)]">
            <Input label="Nombre" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} error={nameError} />
            <Textarea label="Descripción" value={description} rows={4} maxLength={500} onChange={(e) => setDescription(e.target.value)} error={descriptionError} />
            <div className="flex items-center justify-between gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-4)]">
              <label htmlFor="line-active" className="cursor-pointer">
                <span className="block text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">Línea activa</span>
                <span className="block text-[length:var(--text-xs)] text-[var(--text-muted)]">Las líneas inactivas no se ofrecen al crear proyectos.</span>
              </label>
              <Switch id="line-active" checked={active} onChange={setActive} />
            </div>
          </div>
      </FormModalShell>
    </Modal>
  );
}
