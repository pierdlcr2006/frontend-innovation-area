import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { FormModalShell } from '../ui/FormModalShell';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { AdminSelectField } from '../admin/AdminSelectField';
import type { MentorProjectOverview } from '@domain';
import type { ScheduleMentorSessionPayload } from '@application/dtos';

const MODALITIES = [
  { value: 'ONLINE', label: 'Virtual' },
  { value: 'IN_PERSON', label: 'Presencial' },
  { value: 'HYBRID', label: 'Híbrida' },
];

interface ScheduleSessionModalProps {
  open: boolean;
  initialStartsAt?: string;
  projects: MentorProjectOverview[];
  isSaving: boolean;
  error?: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (projectId: string, payload: ScheduleMentorSessionPayload) => Promise<void>;
}

// Sin <form>: el footer vive en un portal de Radix; el envío es por onClick.
export function ScheduleSessionModal({ open, initialStartsAt = '', projects, isSaving, error, onOpenChange, onSubmit }: ScheduleSessionModalProps) {
  const [projectId, setProjectId] = useState('');
  const [startsAt, setStartsAt] = useState(initialStartsAt);
  const [duration, setDuration] = useState('60');
  const [modality, setModality] = useState('ONLINE');
  const [meetingUrl, setMeetingUrl] = useState('');
  const [agenda, setAgenda] = useState('');

  const minutes = Number(duration);
  // El backend exige enlace en sesiones virtuales o híbridas (MENTOR_SESSION_LINK_REQUIRED).
  const needsLink = modality !== 'IN_PERSON';
  const valid = projectId && startsAt && agenda.trim() && Number.isFinite(minutes) && minutes > 0 && (!needsLink || meetingUrl.trim());

  const submit = async () => {
    if (!valid) return;
    await onSubmit(projectId, {
      startsAt: new Date(`${startsAt}:00-05:00`).toISOString(),
      durationMinutes: minutes,
      modality,
      meetingUrl: meetingUrl.trim() || undefined,
      agenda: agenda.trim(),
    });
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <FormModalShell
        title="Agendar sesión de asesoría"
        description="El equipo del proyecto recibirá una notificación con la fecha y la agenda."
        className="max-w-[560px]"
        footer={
          <div className="flex flex-wrap justify-end gap-[var(--space-2)]">
            <Button variant="navy" className="mentor-raised-action mentor-raised-action--wine min-h-11 w-32 normal-case tracking-normal" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button variant="navy" className="mentor-raised-action mentor-raised-action--navy min-h-11 w-32 normal-case tracking-normal" disabled={!valid || isSaving} onClick={submit}>Agendar</Button>
          </div>
        }
      >
        <div className="mentor-schedule-fields flex flex-col gap-[var(--space-4)]">
          {error && <p role="alert" className="rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] p-[var(--space-3)] text-[length:var(--text-sm)] text-[var(--color-danger)]">{error}</p>}
          <AdminSelectField
            label="Proyecto"
            value={projectId}
            options={projects.map((p) => ({ value: p.projectId, label: p.projectName }))}
            onChange={setProjectId}
            placeholder="Selecciona un proyecto"
          />
          <Input label="Fecha y hora (Lima)" aria-label="Fecha y hora (Lima)" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
          <Input label="Duración (minutos)" type="number" min={15} step={15} value={duration} onChange={(e) => setDuration(e.target.value)} />
          <AdminSelectField label="Modalidad" value={modality} options={MODALITIES} onChange={setModality} />
          <Input label={needsLink ? 'Enlace de la reunión' : 'Enlace de la reunión (opcional)'} type="url" value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} />
          <Textarea label="Agenda" value={agenda} onChange={(e) => setAgenda(e.target.value)} rows={3} />
        </div>
      </FormModalShell>
    </Modal>
  );
}
