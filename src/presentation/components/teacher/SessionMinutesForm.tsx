import { useState } from 'react';
import type { MentorSession } from '@domain';
import { Button } from '@presentation/components/ui/Button';
import { Textarea } from '@presentation/components/ui/Textarea';
import { Input } from '@presentation/components/ui/Input';
import { formatMentorSessionTime } from '@presentation/components/teacher/teacherFormat';

interface SessionMinutesFields {
  attendeeNotes: string;
  minutesText: string;
  agreements?: string;
  commitments: string;
  followUpDate?: string;
}

interface SessionMinutesFormProps {
  session: MentorSession;
  projectName: string;
  isSaving: boolean;
  error?: string | null;
  onCancel: () => void;
  onSubmit: (record: SessionMinutesFields) => Promise<void>;
}

export function SessionMinutesForm({ session, projectName, isSaving, error, onCancel, onSubmit }: SessionMinutesFormProps) {
  const [attendeeNotes, setAttendeeNotes] = useState('');
  const [minutes, setMinutes] = useState('');
  const [agreements, setAgreements] = useState('');
  const [commitments, setCommitments] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const valid = attendeeNotes.trim() && minutes.trim() && commitments.trim();

  return (
    <form className="grid w-full max-w-6xl gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid || isSaving) return;
        void onSubmit({
          attendeeNotes: attendeeNotes.trim(), minutesText: minutes.trim(), agreements: agreements.trim() || undefined,
          commitments: commitments.trim(), followUpDate: followUpDate || undefined,
        });
      }}>
      <aside className="grid gap-3 rounded-[var(--radius-md)] bg-[var(--surface-subtle)] p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="break-words font-semibold">{projectName}</p>
          <p className="mt-1 text-[var(--text-muted)]">{formatMentorSessionTime(session.startsAt)}</p>
        </div>
        <div>
          <h2 className="font-semibold">Tema programado</h2>
          <p className="mt-1 whitespace-pre-wrap break-words text-[var(--text-secondary)]">{session.agenda}</p>
        </div>
      </aside>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 [&_textarea]:min-h-0 [&_textarea]:resize-y [&_textarea]:py-2.5 [&_textarea]:rounded-[var(--radius-md)] [&_textarea]:border [&_textarea]:border-solid [&_textarea]:border-[var(--border-default)] [&_textarea]:shadow-none [&_textarea:hover]:shadow-none [&_textarea:focus]:border-[var(--color-brand-500)] [&_textarea:focus]:shadow-none">
        {error && <p role="alert" className="sm:col-span-2 rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] p-3 text-sm text-[var(--color-danger)]">{error}</p>}
        <Textarea label="Asistentes" aria-label="Asistentes" required rows={2} maxLength={2000}
          placeholder="Nombres y roles de quienes asistieron" value={attendeeNotes} onChange={(event) => setAttendeeNotes(event.target.value)} />
        <Textarea label="Desarrollo de la sesión" aria-label="Desarrollo de la sesión" required rows={3} maxLength={4000}
          placeholder="Temas revisados, avances y observaciones" value={minutes} onChange={(event) => setMinutes(event.target.value)} />
        <Textarea label="Acuerdos (opcional)" aria-label="Acuerdos" rows={2} maxLength={4000}
          value={agreements} onChange={(event) => setAgreements(event.target.value)} />
        <Textarea label="Compromisos y responsables" aria-label="Compromisos y responsables" required rows={3} maxLength={4000}
          placeholder="Acción, responsable y plazo. Si no hubo compromisos, indícalo aquí." value={commitments} onChange={(event) => setCommitments(event.target.value)} />
        <Input type="date" label="Próximo seguimiento (opcional)" aria-label="Próximo seguimiento" value={followUpDate}
          onChange={(event) => setFollowUpDate(event.target.value)} />
        <div className="flex flex-wrap justify-end gap-2 sm:col-span-2 border-t border-[var(--border-default)] pt-4">
          <Button type="button" variant="navy" className="mentor-raised-action mentor-raised-action--wine h-11 w-40 px-3 text-sm normal-case tracking-normal"
            disabled={isSaving} onClick={onCancel}>Cancelar</Button>
          <Button type="submit" variant="navy" className="mentor-raised-action mentor-raised-action--navy h-11 w-40 px-3 text-sm normal-case tracking-normal"
            disabled={!valid || isSaving}>{isSaving ? 'Guardando…' : 'Guardar y cerrar'}</Button>
        </div>
      </div>
    </form>
  );
}
