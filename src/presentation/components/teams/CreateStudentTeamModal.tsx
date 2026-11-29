import { useId, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { AdminSelectField } from '@presentation/components/admin/AdminSelectField';
import { Button } from '@presentation/components/ui/Button';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { FormModalShell } from '@presentation/components/ui/FormModalShell';
import { Input } from '@presentation/components/ui/Input';
import { Modal } from '@presentation/components/ui/Modal';
import { Textarea } from '@presentation/components/ui/Textarea';
import { translateApiError } from '@shared/errorMessages';

const campuses = [
  { value: 'LIMA', label: 'Lima' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];

export function CreateStudentTeamModal({ onClose, onCreated }: {
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const formId = useId();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [campusCode, setCampusCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const canSubmit = Boolean(name.trim() && campusCode && !saving);

  async function create() {
    if (!canSubmit) return;
    setSaving(true);
    setError(undefined);
    try {
      const team = await container.teams.create.execute({ name: name.trim(), description: description.trim(), campusCode, tags: [] });
      onCreated(team.id);
    } catch (cause) {
      setError(translateApiError(cause, 'No se pudo crear el equipo.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open onOpenChange={(open) => { if (!open && !saving) onClose(); }}>
      <FormModalShell title="Crear equipo" description="Crea el equipo e invita a tus compañeros desde Mis equipos."
        className="max-w-lg"
        footer={<div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="ghost" disabled={saving} onClick={onClose}>Cancelar</Button>
          <Button type="submit" form={formId} variant="navy" className="mentor-raised-action mentor-raised-action--navy normal-case"
            disabled={!canSubmit}>{saving ? 'Creando…' : 'Crear equipo'}</Button>
        </div>}>
        <form id={formId} className="space-y-4" onSubmit={(event) => { event.preventDefault(); void create(); }}>
          <Input label="Nombre del equipo" aria-label="Nombre del equipo" value={name} required maxLength={180}
            disabled={saving} onChange={(event) => setName(event.target.value)} />
          <AdminSelectField label="Sede" value={campusCode} options={campuses} placeholder="Selecciona una sede"
            disabled={saving} onChange={setCampusCode} />
          <Textarea label="Descripción (opcional)" aria-label="Descripción (opcional)" value={description} rows={3}
            maxLength={1200} disabled={saving} onChange={(event) => setDescription(event.target.value)} />
          {error && <FeedbackAlert type="error" message={error} />}
        </form>
      </FormModalShell>
    </Modal>
  );
}
