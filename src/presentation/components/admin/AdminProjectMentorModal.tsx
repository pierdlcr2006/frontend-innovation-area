import { useEffect, useState, type FormEvent } from 'react';
import type { AdminProjectSummary, MentorCandidate } from '@domain';
import { Button } from '@presentation/components/ui/Button';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Input } from '@presentation/components/ui/Input';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '@presentation/components/ui/Modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@presentation/components/ui/Select';
import { container } from '@infrastructure/di/container';
import { translateApiError } from '@shared/errorMessages';

type Props = {
  project: AdminProjectSummary;
  onAssign: (projectId: string, userId: string) => Promise<unknown>;
  onClose: () => void;
  onSuccess: () => void;
};

// Project-specific workflow: a directory selection creates a pending mentorship invitation.
export function AdminProjectMentorModal({ project, onAssign, onClose, onSuccess }: Props) {
  const [search, setSearch] = useState('');
  const [mentorId, setMentorId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [candidates, setCandidates] = useState<MentorCandidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [directoryError, setDirectoryError] = useState<string>();
  const selected = candidates.some((user) => user.id === mentorId);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const result = await container.projects.searchMentorCandidates.execute(project.id, search, controller.signal);
        if (!controller.signal.aborted) setCandidates(result);
      } catch (cause) {
        if (!controller.signal.aborted) {
          setCandidates([]);
          setDirectoryError(translateApiError(cause, 'No se pudieron buscar docentes.'));
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [project.id, search]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!selected || busy || isLoading) return;
    setBusy(true);
    setError(undefined);
    try {
      await onAssign(project.id, mentorId);
      onSuccess();
    } catch (cause) {
      setError(translateApiError(cause, 'No se pudo enviar la invitación de mentoría.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <ModalContent className="max-w-lg">
        <ModalHeader>
          <ModalTitle>Invitar asesor</ModalTitle>
          <ModalDescription>{project.name}. El docente tendrá acceso al proyecto cuando acepte la invitación.</ModalDescription>
        </ModalHeader>
        <form className="space-y-4 p-1" onSubmit={submit}>
          <Input
            aria-label="Buscar docente"
            placeholder="Nombre o correo del docente"
            value={search}
            disabled={busy}
            onChange={(event) => { setIsLoading(true); setDirectoryError(undefined); setSearch(event.target.value); setMentorId(''); }}
          />
          <Select value={mentorId} onValueChange={setMentorId} disabled={busy || isLoading || !candidates.length}>
            <SelectTrigger aria-label="Docente asesor">
              <SelectValue placeholder={isLoading ? 'Buscando docentes…' : 'Selecciona un docente'} />
            </SelectTrigger>
            <SelectContent>
              {candidates.map((user) => (
                <SelectItem value={user.id} key={user.id}>{user.fullName} · {user.institutionalEmail}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {directoryError && <FeedbackAlert type="error" message={directoryError} />}
          {!isLoading && !directoryError && !candidates.length && <p role="status">No se encontraron docentes activos.</p>}
          {error && <FeedbackAlert type="error" message={error} />}
          <Button type="submit" variant="navy" fullWidth className="mentor-raised-action mentor-raised-action--navy" disabled={busy || isLoading || !selected}>
            {busy ? 'Enviando…' : 'Enviar invitación'}
          </Button>
        </form>
      </ModalContent>
    </Modal>
  );
}
