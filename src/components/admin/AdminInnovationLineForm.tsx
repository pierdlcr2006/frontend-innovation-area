import { type FormEvent, useMemo, useState } from 'react';
import { Plus, Save } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import type { CreateInnovationLinePayload } from '../../features/admin/types';

type AdminInnovationLineFormProps = {
  isSaving: boolean;
  onCancel?: () => void;
  onSubmit: (payload: CreateInnovationLinePayload) => Promise<unknown>;
  onSuccess?: () => void;
};

const initialForm: CreateInnovationLinePayload = {
  code: '',
  name: '',
  description: '',
};

export function AdminInnovationLineForm({ isSaving, onCancel, onSubmit, onSuccess }: AdminInnovationLineFormProps) {
  const [form, setForm] = useState<CreateInnovationLinePayload>(initialForm);
  const [submitted, setSubmitted] = useState(false);

  const errors = useMemo(() => ({
    code: submitted && !form.code.trim() ? 'Ingresa un código.' : '',
    name: submitted && !form.name.trim() ? 'Ingresa un nombre.' : '',
    description: submitted && !form.description.trim() ? 'Ingresa una descripción.' : '',
  }), [form, submitted]);

  const hasErrors = Boolean(errors.code || errors.name || errors.description);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (hasErrors || !form.code.trim() || !form.name.trim() || !form.description.trim()) return;

    const created = await onSubmit({
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      description: form.description.trim(),
    });

    if (created) {
      setForm(initialForm);
      setSubmitted(false);
      onSuccess?.();
    }
  };

  return (
    <form
      aria-label="Crear línea de innovación"
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-[var(--space-4)]"
    >
      <div data-modal-step>
        <Input
          label="Código"
          value={form.code}
          onChange={(event) => setForm((current) => ({ ...current, code: event.target.value }))}
          placeholder="Ej: SOSTENIBILIDAD"
          error={errors.code}
          labelClassName="font-semibold"
          className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
        />
      </div>

      <div data-modal-step>
        <Input
          label="Nombre"
          value={form.name}
          onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          placeholder="Nombre de la línea"
          error={errors.name}
          labelClassName="font-semibold"
          className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
        />
      </div>

      <div data-modal-step>
        <Textarea
          label="Descripción"
          value={form.description}
          onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          placeholder="Describe el alcance de esta línea de innovación"
          error={errors.description}
          labelClassName="font-semibold"
          className="min-h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] py-[var(--space-3)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
        />
      </div>

      <div data-modal-step className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-subtle)] pt-[var(--space-3)] sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outlined"
          onClick={onCancel}
          disabled={isSaving}
          className="h-9 px-4 text-xs font-bold"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="navy"
          disabled={isSaving}
          className="h-9 border border-[var(--border-brand)] px-4 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
        >
          {isSaving ? <Save size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          Crear línea
        </Button>
      </div>
    </form>
  );
}
