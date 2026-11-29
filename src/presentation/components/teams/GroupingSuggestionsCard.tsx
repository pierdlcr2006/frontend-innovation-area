import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Checkbox } from '../ui/Checkbox';
import { Skeleton } from '../ui/Skeleton';
import type { TeamGroupingCandidate } from '@domain';

interface GroupingSuggestionsCardProps {
  suggestions: TeamGroupingCandidate[];
  isLoading: boolean;
  isInviting: boolean;
  onInvite: (userIds: string[]) => Promise<boolean>;
  onInviteEmail: (email: string) => Promise<boolean>;
}

// Solo el líder ve sugerencias: compañeros de su sede ordenados por afinidad académica.
export function GroupingSuggestionsCard({ suggestions, isLoading, isInviting, onInvite, onInviteEmail }: GroupingSuggestionsCardProps) {
  const [email, setEmail] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (id: string) => setSelected((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]));
  const send = async () => {
    if (await onInvite(selected)) setSelected([]);
  };

  return (
    <Card className="border border-[var(--border-default)] p-[var(--space-5)] shadow-[var(--shadow-card)]" data-testid="grouping-suggestions">
      <h2 className="inline-flex items-center gap-2 text-[length:var(--text-base)] font-bold text-[var(--text-primary)]">
        Invitar integrantes
      </h2>
      <form className="mt-3 space-y-2 border-b border-[var(--border-default)] pb-4" onSubmit={async (event) => {
        event.preventDefault();
        if (await onInviteEmail(email.trim())) setEmail('');
      }}>
        <label htmlFor="team-invite-email" className="block text-sm font-bold">Invitar por correo institucional</label>
        <div className="flex flex-wrap items-center gap-2 xl:flex-nowrap">
        <Input id="team-invite-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)}
          placeholder="estudiante@tecsup.edu.pe" className="!h-10" disabled={isInviting} />
        <Button type="submit" variant="navy" size="sm" disabled={isInviting || !email.trim()}
          className="mentor-raised-action mentor-raised-action--navy shrink-0 whitespace-nowrap normal-case">
          <Mail size={16} aria-hidden="true" /> Enviar invitación
        </Button>
        </div>
      </form>
      <h3 className="mt-4 text-sm font-bold">Compañeros sugeridos</h3>
      <p className="mt-1 text-[length:var(--text-xs)] text-[var(--text-muted)]">Estudiantes de tu sede sin equipo, ordenados por afinidad con tu carrera.</p>
      <div className="mt-3 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-default)]">
        <div className="flex justify-between bg-[var(--surface-subtle)] px-3 py-2 text-xs font-semibold">
          <span>Compañero</span><span>Afinidad</span>
        </div>
      <ul className="flex max-h-44 flex-col divide-y divide-[var(--border-subtle)] overflow-y-auto">
        {isLoading ? [0, 1, 2].map((i) => <li key={i} className="py-[var(--space-3)]"><Skeleton className="h-10 w-full" /></li>)
          : suggestions.length === 0 ? (
            <li className="py-[var(--space-3)] text-[length:var(--text-sm)] text-[var(--text-muted)]">No hay compañeros disponibles por ahora.</li>
          ) : suggestions.map((candidate) => (
            <li key={candidate.userId} className="px-3">
              <label className="flex min-h-12 cursor-pointer items-center gap-[var(--space-3)] py-[var(--space-2)]">
                <Checkbox checked={selected.includes(candidate.userId)} onChange={() => toggle(candidate.userId)} aria-label={`Seleccionar a ${candidate.fullName}`} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">{candidate.fullName}</span>
                  <span className="block truncate text-[length:var(--text-xs)] text-[var(--text-muted)]">{candidate.careerCode ?? candidate.areaCode ?? candidate.institutionalEmail}</span>
                </span>
                <span className="text-[length:var(--text-xs)] font-bold tabular-nums text-[var(--text-secondary)]" title="Afinidad">{Math.round(candidate.affinityScore)} pts</span>
              </label>
            </li>
          ))}
      </ul>
      </div>
      <Button variant="navy" fullWidth disabled={selected.length === 0 || isInviting} onClick={() => void send()} className="mt-[var(--space-4)] min-h-11 gap-2 mentor-raised-action mentor-raised-action--navy normal-case disabled:cursor-not-allowed disabled:opacity-50">
        <Send size={15} aria-hidden="true" /> {isInviting ? 'Enviando…' : selected.length ? `Invitar (${selected.length})` : 'Invitar seleccionados'}
      </Button>
    </Card>
  );
}
