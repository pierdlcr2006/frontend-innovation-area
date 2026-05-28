import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Plus, Save } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { AdminSelectField } from './AdminSelectField';
import { CAMPUS_OPTIONS, NO_SELECTION_VALUE } from '../../features/admin/userFormConfig';
import type { AdminTeamDetail, CreateTeamPayload } from '../../features/admin/types';

type AdminTeamFormProps = {
  team?: AdminTeamDetail | null;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (payload: CreateTeamPayload) => Promise<unknown>;
  onSuccess?: () => void;
};

const initialForm: CreateTeamPayload = {
  name: '',
  description: '',
  campusCode: 'LIMA',
  tags: [],
};

const TEAM_CAMPUS_OPTIONS = CAMPUS_OPTIONS.filter((option) => option.value !== NO_SELECTION_VALUE);

function tagsToText(tags?: string[]) {
  return tags?.join(', ') ?? '';
}

function parseTags(value: string) {
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function AdminTeamForm({ team, isSaving, onCancel, onSubmit, onSuccess }: AdminTeamFormProps) {
  const [form, setForm] = useState<CreateTeamPayload>(initialForm);
  const [tagsText, setTagsText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const isEditing = Boolean(team?.id);

  useEffect(() => {
    setForm({
      name: team?.name ?? '',
      description: team?.description ?? '',
      campusCode: team?.campusCode ?? 'LIMA',
      tags: team?.tags ?? [],
    });
    setTagsText(tagsToText(team?.tags));
    setSubmitted(false);
  }, [team]);

  const errors = useMemo(() => ({
    name: submitted && !form.name.trim() ? 'Ingresa un nombre.' : '',
    description: submitted && !form.description.trim() ? 'Ingresa una descripción.' : '',
    campusCode: submitted && !form.campusCode.trim() ? 'Ingresa una sede.' : '',
  }), [form, submitted]);

  const hasErrors = Boolean(errors.name || errors.description || errors.campusCode);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (hasErrors || !form.name.trim() || !form.description.trim() || !form.campusCode.trim()) return;

    const saved = await onSubmit({
      name: form.name.trim(),
      description: form.description.trim(),
      campusCode: form.campusCode.trim().toUpperCase(),
      tags: parseTags(tagsText),
    });

    if (saved) {
      if (!isEditing) {
        setForm(initialForm);
        setTagsText('');
      }
      setSubmitted(false);
      onSuccess?.();
    }
  };

  return (
    <form aria-label={isEditing ? 'Editar team' : 'Crear team'} onSubmit={handleSubmit} className="grid grid-cols-1 gap-[var(--space-4)]">
      <Input
        label="Nombre"
        value={form.name}
        onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
        placeholder="Nombre del team"
        error={errors.name}
        className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
      />

      <Textarea
        label="Descripción"
        value={form.description}
        onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
        placeholder="Describe el propósito del team"
        error={errors.description}
        className="min-h-[96px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
      />

      <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
        <AdminSelectField
          label="Sede"
          value={form.campusCode}
          options={TEAM_CAMPUS_OPTIONS}
          triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
          onChange={(value) => setForm((current) => ({ ...current, campusCode: value }))}
        />
        <Input
          label="Tags"
          value={tagsText}
          onChange={(event) => setTagsText(event.target.value)}
          placeholder="iot, semillero, prototipo"
          className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
        />
      </div>

      <div className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-subtle)] pt-[var(--space-3)] sm:flex-row sm:justify-end">
        <Button type="button" variant="outlined" onClick={onCancel} disabled={isSaving} className="h-9 px-4 text-xs font-bold">
          Cancelar
        </Button>
        <Button type="submit" variant="navy" disabled={isSaving} className="h-9 border border-[var(--border-brand)] px-4 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]">
          {isSaving ? <Save size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          {isEditing ? 'Guardar team' : 'Crear team'}
        </Button>
      </div>
    </form>
  );
}
