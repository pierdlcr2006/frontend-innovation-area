import { useEffect, useMemo, useRef, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useStudentResource } from '@presentation/hooks/participant/useStudentWorkspace';
import { AdminSelectField } from '@presentation/components/admin/AdminSelectField';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Loading } from '@presentation/components/ui/Spinner';

type Props = {
  maxTeamSize?: number | null;
  onChange: (teamId?: string) => void;
  onBlocked: (blocked: boolean) => void;
};

export function ApplicationTeamPicker({ maxTeamSize, onChange, onBlocked }: Props) {
  const userId = useAuthStore((state) => state.session?.user.id);
  const [teamId, setTeamId] = useState('');
  const [names, setNames] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const load = useMemo(() => userId ? (signal: AbortSignal) =>
    container.teams.search.execute({ memberId: userId, status: 'ACTIVE', size: 100 }, signal) : undefined, [userId]);
  const teams = useStudentResource(load);

  async function select(value: string) {
    setTeamId(value);
    setNames([]);
    setError(undefined);
    if (value === 'individual') {
      onChange(undefined);
      onBlocked(false);
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    onBlocked(true);
    try {
      const roster = await container.teams.listMembers.execute(value, controller.signal);
      if (controller.signal.aborted) return;
      if (!roster.some((member) => member.active && member.role === 'OWNER' && (member.userId ?? member.user.id) === userId)) {
        setError('Solo puedes vincular un equipo que lideres.');
        return;
      }
      const active = roster.filter((member) => member.active && (member.userId ?? member.user.id) !== userId);
      if (maxTeamSize != null && active.length + 1 > maxTeamSize) {
        setError(`Este equipo supera el máximo de ${maxTeamSize} integrantes, incluyéndote.`);
        return;
      }
      onChange(value);
      setNames(active.map((member) => member.user.fullName));
      onBlocked(false);
    } catch {
      if (!controller.signal.aborted) setError('No se pudieron cargar los integrantes. Selecciona otro equipo o postula de forma individual.');
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <AdminSelectField label="Equipo (opcional)" value={teamId} disabled={busy || teams.loading}
        placeholder="Postular de forma individual"
        options={[{ value: 'individual', label: 'Postular de forma individual' },
          ...(teams.data?.content ?? []).map(({ id, name }) => ({ value: id, label: name }))]}
        onChange={(value) => void select(value)} />
      <p className="text-xs text-[var(--text-secondary)]">El equipo quedará vinculado a la postulación y se incluirán sus integrantes activos.</p>
      {teams.failed && <FeedbackAlert type="error" message="No se pudieron cargar tus equipos." />}
      {busy && <Loading message="Cargando integrantes…" />}
      {error && <FeedbackAlert type="error" message={error} />}
      {names.length > 0 && <p className="text-sm text-[var(--text-secondary)]">{names.join(', ')}</p>}
    </div>
  );
}
