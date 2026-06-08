import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import type { EventEditionListItem, EventCall, EventChallenge } from '@domain';

export type EditionScope = { call: EventCall | null; challenges: EventChallenge[] };

type ScopesMap = Record<string, EditionScope>;

function editionKind(edition: EventEditionListItem): 'calls' | 'challenges' | null {
  const type = String(edition.event.type).toUpperCase();
  if (type === 'PITCH_COMPETITION') return 'calls';
  if (type === 'INNOVATION_CHALLENGE') return 'challenges';
  return null;
}

/**
 * Carga, por edición, su convocatoria (call, máx. 1) o sus retos (challenges),
 * para que las cards de Ediciones sepan si bloquear "Convocatoria" o mostrar
 * "Lista de retos". Expone `refreshOne` para refrescar tras una mutación.
 */
export function useEditionScopesMap(editions: EventEditionListItem[]) {
  const [scopes, setScopes] = useState<ScopesMap>({});

  const loadOne = useCallback(async (edition: EventEditionListItem, signal?: AbortSignal): Promise<EditionScope | null> => {
    const kind = editionKind(edition);
    if (!kind) return null;
    try {
      if (kind === 'calls') {
        const calls = await container.events.listCalls.execute(edition.id, signal);
        return { call: calls?.[0] ?? null, challenges: [] };
      }
      const challenges = await container.events.listChallenges.execute(edition.id, signal);
      return { call: null, challenges: challenges ?? [] };
    } catch {
      return { call: null, challenges: [] };
    }
  }, []);

  useEffect(() => {
    if (editions.length === 0) {
      setScopes({});
      return undefined;
    }
    const controller = new AbortController();
    let cancelled = false;
    void Promise.all(editions.map(async (edition) => {
      const scope = await loadOne(edition, controller.signal);
      return [edition.id, scope] as const;
    })).then((entries) => {
      if (cancelled) return;
      const next: ScopesMap = {};
      entries.forEach(([id, scope]) => { if (scope) next[id] = scope; });
      setScopes(next);
    });
    return () => { cancelled = true; controller.abort(); };
  }, [editions, loadOne]);

  const refreshOne = useCallback(async (edition: EventEditionListItem) => {
    const scope = await loadOne(edition);
    if (scope) setScopes((curr) => ({ ...curr, [edition.id]: scope }));
  }, [loadOne]);

  return { scopes, refreshOne };
}
