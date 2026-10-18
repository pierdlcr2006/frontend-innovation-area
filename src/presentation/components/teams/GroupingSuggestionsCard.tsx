import { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Checkbox } from '../ui/Checkbox';
import { Skeleton } from '../ui/Skeleton';
import type { TeamGroupingCandidate } from '@domain';

interface GroupingSuggestionsCardProps {
  suggestions: TeamGroupingCandidate[];
  isLoading: boolean;
  isInviting: boolean;
  onInvite: (userIds: string[]) => Promise<void>;
}

// Solo el líder ve sugerencias: compañeros de su sede ordenados por afinidad académica.
export function GroupingSuggestionsCard({ suggestions, isLoading, isInviting, onInvite }: GroupingSuggestionsCardProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (id: string) => setSelected((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]));
  const send = async () => {
    await onInvite(selected);
    setSelected([]);
  };

  return (
    <Card className="border border-[var(--border-default)] p-[var(--space-5)] shadow-[var(--shadow-card)]" data-testid="grouping-suggestions">
      <h2 className="inline-flex items-center gap-2 text-[length:var(--text-base)] font-bold text-[var(--text-primary)]">
        <Sparkles size={16} aria-hidden="true" /> Compañeros sugeridos
      </h2>
      <p className="mt-1 text-[length:var(--text-xs)] text-[var(--text-muted)]">Estudiantes de tu sede sin equipo, ordenados por afinidad con tu carrera.</p>
      <ul className="mt-[var(--space-4)] flex flex-col divide-y divide-[var(--border-subtle)]">
        {isLoading ? [0, 1, 2].map((i) => <li key={i} className="py-[var(--space-3)]"><Skeleton className="h-10 w-full" /></li>)
          : suggestions.length === 0 ? (
            <li className="py-[var(--space-3)] text-[length:var(--text-sm)] text-[var(--text-muted)]">No hay compañeros disponibles por ahora.</li>
          ) : suggestions.map((candidate) => (
            <li key={candidate.userId}>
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
      <Button variant="navy" fullWidth disabled={selected.length === 0 || isInviting} onClick={() => void send()} className="mt-[var(--space-4)] min-h-11 gap-2 rounded-full normal-case disabled:cursor-not-allowed disabled:opacity-50">
        <Send size={15} aria-hidden="true" /> {isInviting ? 'Enviando…' : selected.length ? `Invitar (${selected.length})` : 'Selecciona compañeros'}
      </Button>
    </Card>
  );
}
