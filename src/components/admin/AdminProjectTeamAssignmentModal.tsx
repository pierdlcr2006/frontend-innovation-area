import { useCallback, useEffect, useState } from 'react';
import { Inbox } from 'lucide-react';
import { getProjectTeamCandidates } from '../../features/admin/api/projectsApi';
import { linkTeamProject } from '../../features/admin/api/teamsApi';
import type {
  AdminTeamSearchParams,
  AdminTeamSummary,
  AdminProjectSummary,
  PageResponse,
} from '../../features/admin/types';
import { useAuthStore } from '../../store/useAuthStore';
import { AdminEmptyState } from './AdminEmptyState';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from '../ui/Modal';
import { SearchInput } from '../ui/SearchInput';
import { Loading } from '../ui/Spinner';

interface AdminProjectTeamAssignmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: AdminProjectSummary | null;
}

export function AdminProjectTeamAssignmentModal({
  open,
  onOpenChange,
  project,
}: AdminProjectTeamAssignmentModalProps) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const [teamFilters, setTeamFilters] = useState<AdminTeamSearchParams>({
    page: 0,
    size: 10,
    sort: 'name,asc',
  });
  const [teamsPage, setTeamsPage] = useState<PageResponse<AdminTeamSummary> | null>(null);
  const [isTeamsLoading, setIsTeamsLoading] = useState(false);
  const [mutatingTeamId, setMutatingTeamId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const teams = teamsPage?.content ?? [];

  // Load candidate teams list
  const loadTeams = useCallback(
    async (signal?: AbortSignal) => {
      if (!project) return;
      setIsTeamsLoading(true);

      try {
        const response = await getProjectTeamCandidates(
          accessToken,
          project.id,
          {
            search: teamFilters.search,
            page: teamFilters.page,
            size: teamFilters.size,
            sort: teamFilters.sort,
          },
          signal
        );
        setTeamsPage(response);
      } catch (error) {
        if (signal?.aborted) return;
        setFeedback({
          type: 'error',
          message: error instanceof Error ? error.message : 'No se pudieron cargar los equipos candidatos.',
        });
      } finally {
        if (!signal?.aborted) setIsTeamsLoading(false);
      }
    },
    [accessToken, teamFilters, project]
  );

  useEffect(() => {
    if (!open || !project) return undefined;
    const controller = new AbortController();
    void loadTeams(controller.signal);
    return () => controller.abort();
  }, [open, loadTeams, project]);

  // Clear states when closing
  const handleOpenChange = (isOpen: boolean) => {
    onOpenChange(isOpen);
    if (!isOpen) {
      setTeamsPage(null);
      setTeamFilters({ page: 0, size: 10, sort: 'name,asc' });
      setFeedback(null);
    }
  };

  const handleAssignTeam = async (team: AdminTeamSummary) => {
    if (!project) return;

    setMutatingTeamId(team.id);
    try {
      await linkTeamProject(accessToken!, team.id, project.id);
      setFeedback({
        type: 'success',
        message: `Proyecto asignado correctamente al equipo "${team.name}".`,
      });
      // Refresh candidates list immediately
      void loadTeams();
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo asignar el equipo.',
      });
    } finally {
      setMutatingTeamId(null);
    }
  };

  const updateSearchFilter = (search: string) => {
    setTeamFilters((current) => ({ ...current, search, page: 0 }));
  };

  return (
    <Modal open={open} onOpenChange={handleOpenChange}>
      <ModalContent className="max-w-[800px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            Asignar proyecto a Equipos
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Proyecto: <span className="text-[var(--text-primary)] font-bold">{project?.name}</span>. Selecciona un equipo candidato para vincularlo al proyecto.
          </ModalDescription>
        </ModalHeader>

        {feedback && (
          <div className="px-[var(--space-6)] pt-[var(--space-4)]">
            <FeedbackAlert
              type={feedback.type}
              message={feedback.message}
              onDismiss={() => setFeedback(null)}
            />
          </div>
        )}

        <div className="flex min-h-0 flex-1 flex-col gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-5)]">
          <SearchInput
            value={teamFilters.search ?? ''}
            onChange={(e) => updateSearchFilter(e.target.value)}
            onClear={() => updateSearchFilter('')}
            placeholder="Buscar equipos candidatos por nombre..."
            className="h-12 rounded-[var(--radius-lg)] bg-[var(--surface-base)]"
          />

          <div className="max-h-[50vh] min-h-[280px] overflow-y-auto pr-1">
            {isTeamsLoading && !mutatingTeamId ? (
              <Loading message="Cargando equipos candidatos..." className="py-12" />
            ) : teams.length === 0 ? (
              <AdminEmptyState
                icon={<Inbox size={24} aria-hidden="true" />}
                title="Sin equipos candidatos"
                description="No hay equipos disponibles o aptos para asignación en este momento."
                minHeightClassName="min-h-[250px]"
              />
            ) : (
              <div className="space-y-[var(--space-3)]">
                {teams.map((team) => {
                  const isMutating = mutatingTeamId === team.id;

                  return (
                    <div
                      key={team.id}
                      className="flex items-center justify-between gap-[var(--space-4)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)] hover:border-[var(--color-brand-500)]/30 transition-colors"
                    >
                      <div className="min-w-0 flex-1 px-[var(--space-2)]">
                        <p className="break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">
                          {team.name}
                        </p>
                        {team.description && (
                          <p className="truncate text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)] mt-0.5">
                            {team.description}
                          </p>
                        )}
                        {team.campusCode && (
                          <div className="mt-1">
                            <Badge variant="neutral" size="sm" appearance="soft">
                              {team.campusCode}
                            </Badge>
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={isMutating || mutatingTeamId !== null}
                          onClick={() => handleAssignTeam(team)}
                          className="h-10 rounded-full px-5 normal-case text-xs font-black shadow-[var(--shadow-xs)]"
                        >
                          {isMutating ? 'Asignando...' : 'Asignar'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-[var(--space-6)] py-[var(--space-4)] bg-[var(--surface-subtle)]/50">
          <div className="flex gap-[var(--space-2)]">
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => handleOpenChange(false)}
              className="min-h-11 px-5 normal-case tracking-normal"
            >
              Cancelar
            </Button>
          </div>
          <div className="flex items-center gap-[var(--space-4)]">
            <p className="text-[length:var(--text-xs)] font-bold text-[var(--text-muted)]">
              {teamsPage ? `${teamsPage.totalElements} candidatos` : 'Cargando candidatos'}
            </p>
            <div className="flex gap-[var(--space-2)]">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={teamsPage?.first ?? true}
                onClick={() =>
                  setTeamFilters((current) => ({
                    ...current,
                    page: Math.max((current.page ?? 0) - 1, 0),
                  }))
                }
                className="min-h-11 px-4 normal-case tracking-normal"
              >
                Anterior
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={teamsPage?.last ?? true}
                onClick={() =>
                  setTeamFilters((current) => ({
                    ...current,
                    page: (current.page ?? 0) + 1,
                  }))
                }
                className="min-h-11 px-4 normal-case tracking-normal"
              >
                Siguiente
              </Button>
            </div>
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}
