import { useEffect, useRef, useState } from 'react';
import { Search, X, UserPlus, Loader2 } from 'lucide-react';
import { container } from '@infrastructure/di/container';
import type { MemberCandidate } from '@domain';

interface MemberPickerProps {
  editionId: string;
  value: string[];
  onChange: (next: string[]) => void;
  // Etiquetas iniciales (userId → nombre) para integrantes ya seleccionados
  // que aún no aparecen en los resultados de búsqueda (p. ej. al editar).
  initialLabels?: Record<string, string>;
  // Tamaño máximo del equipo (incluye al postulante). Cuando se alcanza, se
  // bloquea agregar más integrantes. Viene de las reglas de la convocatoria.
  maxMembers?: number | null;
  externalApplicant?: boolean;
}

const labelClass = 'ml-1 text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]';

export function MemberPicker({ editionId, value, onChange, initialLabels, maxMembers, externalApplicant = false }: MemberPickerProps) {
  // El postulante ocupa un cupo automáticamente, por eso se resta 1 al límite.
  const maxAdditionalMembers = typeof maxMembers === 'number' ? Math.max(0, maxMembers - (externalApplicant ? 0 : 1)) : undefined;
  const limitReached = maxAdditionalMembers !== undefined && value.length >= maxAdditionalMembers;
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MemberCandidate[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  // Nombres conocidos por userId, para pintar los chips de seleccionados.
  const [labels, setLabels] = useState<Record<string, string>>(initialLabels ?? {});

  useEffect(() => {
    if (initialLabels) setLabels((curr) => ({ ...initialLabels, ...curr }));
  }, [initialLabels]);

  const debounceRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    const term = query.trim();
    window.clearTimeout(debounceRef.current);
    if (!term) { setResults([]); setIsSearching(false); return undefined; }
    setIsSearching(true);
    const controller = new AbortController();
    debounceRef.current = window.setTimeout(() => {
      container.applications.searchMemberCandidates
        .execute(editionId, { q: term, size: 8 }, controller.signal)
        .then((page) => {
          setResults(page.content ?? []);
          setLabels((curr) => {
            const next = { ...curr };
            (page.content ?? []).forEach((c) => { next[c.id] = c.fullName; });
            return next;
          });
        })
        .catch(() => setResults([]))
        .finally(() => setIsSearching(false));
    }, 350);
    return () => { controller.abort(); window.clearTimeout(debounceRef.current); };
  }, [query, editionId]);

  const add = (candidate: MemberCandidate) => {
    if (limitReached) return;
    if (!value.includes(candidate.id)) onChange([...value, candidate.id]);
    setLabels((curr) => ({ ...curr, [candidate.id]: candidate.fullName }));
    setQuery('');
    setResults([]);
  };
  const remove = (userId: string) => onChange(value.filter((id) => id !== userId));

  return (
    <div>
      <label className={labelClass}>{externalApplicant ? 'Estudiantes del equipo' : 'Integrantes (opcional)'}</label>
      <p className="ml-1 mt-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
        {externalApplicant ? 'El primer estudiante seleccionado será el líder y postulante.' : maxAdditionalMembers !== undefined
          ? `Tú quedas como postulante automáticamente. Equipo máximo: ${maxMembers} integrantes (puedes añadir hasta ${maxAdditionalMembers} más).`
          : 'Tú quedas como postulante automáticamente. Busca estudiantes para añadirlos al equipo.'}
      </p>

      <div className="relative mt-1.5">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={limitReached}
          placeholder={limitReached ? 'Cupo del equipo completo' : 'Buscar por nombre o correo...'}
          className="h-[46px] w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] pl-9 pr-9 text-[length:var(--text-sm)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--color-accent-500)] focus:ring-2 focus:ring-[var(--color-accent-500)]/15 disabled:cursor-not-allowed disabled:opacity-60"
        />
        {isSearching && <Loader2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-[var(--text-muted)]" aria-hidden="true" />}
      </div>
      {limitReached && (
        <p className="ml-1 mt-1 text-[10px] font-bold text-[var(--color-warning)]">
          Alcanzaste el máximo de {maxMembers} integrantes para esta convocatoria.
        </p>
      )}

      {results.length > 0 && !limitReached && (
        <ul className="mt-1.5 max-h-48 overflow-y-auto custom-scrollbar-minimal rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-card)]">
          {results.map((candidate) => {
            const already = value.includes(candidate.id);
            return (
              <li key={candidate.id}>
                <button
                  type="button"
                  disabled={already}
                  onClick={() => add(candidate)}
                  className="flex w-full items-center gap-3 px-[var(--space-3)] py-[var(--space-2)] text-left transition-colors hover:bg-[var(--surface-subtle)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <UserPlus size={15} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">{candidate.fullName}</span>
                    {candidate.institutionalEmail && (
                      <span className="block truncate text-[10px] font-semibold text-[var(--text-muted)]">{candidate.institutionalEmail}</span>
                    )}
                  </span>
                  {already && <span className="shrink-0 text-[10px] font-bold uppercase text-[var(--text-muted)]">Añadido</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {value.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {value.map((userId) => (
            <span key={userId} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-brand-100)] py-1 pl-3 pr-1.5 text-[length:var(--text-xs)] font-bold text-[var(--color-brand-700)]">
              {labels[userId] ?? 'Integrante'}
              <button
                type="button"
                onClick={() => remove(userId)}
                aria-label="Quitar integrante"
                className="flex h-5 w-5 items-center justify-center rounded-full text-[var(--color-brand-700)] transition-colors hover:bg-[var(--color-brand-200)]"
              >
                <X size={13} aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
