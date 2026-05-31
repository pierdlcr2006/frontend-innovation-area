import { useCallback, useEffect, useState } from 'react';
import { Inbox } from 'lucide-react';
import {
  searchTeams,
  listTeamProjects,
  linkTeamProject,
  unlinkTeamProject,
} from '../../features/admin/api/teamsApi';
import type {
  AdminTeamSearchParams,
  AdminTeamSummary,
  AdminProjectSummary,
  AdminTeamProjectLink,
  PageResponse,
} from '../../features/admin/types';
import { useAuthStore } from '../../store/useAuthStore';
import { cn } from '../../lib/utils';
import { AdminEmptyState } from './AdminEmptyState';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { Button } from '../ui/Button';
import { Checkbox } from '../ui/Checkbox';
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
  const accessToken = useAuthStore((state) => state.session?.accessToken);
  const [teamFilters, setTeamFilters] = useState<AdminTeamSearchParams>({
    page: 0,
    size: 10,
    sort: 'name,asc',
  });
  const [teamsPage, setTeamsPage] = useState<PageResponse<AdminTeamSummary> | null>(null);
  const [teamProjectsMap, setTeamProjectsMap] = useState<Record<string, AdminTeamProjectLink[]>>({});
  const [isTeamsLoading, setIsTeamsLoading] = useState(false);
  const [isProjectsLoading, setIsProjectsLoading] = useState(false);
  const [mutatingTeamId, setMutatingTeamId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const teams = teamsPage?.content ?? [];

  // Load teams list
  const loadTeams = useCallback(
    async (signal?: AbortSignal) => {
      if (!accessToken || !project) return;
      setIsTeamsLoading(true);

      try {
        const response = await searchTeams(accessToken, teamFilters, signal);
        setTeamsPage(response);
      } catch (error) {
        if (signal?.aborted) return;
        setFeedback({
          type: 'error',
          message: error instanceof Error ? error.message : 'No se pudieron cargar los equipos.',
        });
      } finally {
        if (!signal?.aborted) setIsTeamsLoading(false);
      }
    },
    [accessToken, teamFilters, project]
  );

  useEffect(() => {
    if (!open || !accessToken || !project) return undefined;
    const controller = new AbortController();
    void loadTeams(controller.signal);
    return () => controller.abort();
  }, [open, accessToken, loadTeams, project]);

  // Load linked projects for each loaded team
  useEffect(() => {
    if (!accessToken || teams.length === 0 || !open) return;

    const fetchProjectsForTeams = async () => {
      setIsProjectsLoading(true);
      const map: Record<string, AdminTeamProjectLink[]> = {};
      await Promise.all(
        teams.map(async (team) => {
          try {
            const projects = await listTeamProjects(accessToken, team.id);
            map[team.id] = projects;
          } catch (error) {
            console.error(`Error fetching projects for team ${team.id}`, error);
            map[team.id] = [];
          }
        })
      );
      setTeamProjectsMap(map);
      setIsProjectsLoading(false);
    };

    void fetchProjectsForTeams();
  }, [accessToken, teams, open]);

  // Clear states when closing
  const handleOpenChange = (isOpen: boolean) => {
    onOpenChange(isOpen);
    if (!isOpen) {
      setTeamsPage(null);
      setTeamProjectsMap({});
      setTeamFilters({ page: 0, size: 10, sort: 'name,asc' });
      setFeedback(null);
    }
  };

  const handleToggleLink = async (team: AdminTeamSummary, isLinked: boolean) => {
    if (!accessToken || !project) return;

    setMutatingTeamId(team.id);
    try {
      if (isLinked) {
        // Link team to project
        await linkTeamProject(accessToken, team.id, project.id);
        setFeedback({
          type: 'success',
          message: `Proyecto asignado correctamente al equipo "${team.name}".`,
        });
      } else {
        // Unlink team from project
        await unlinkTeamProject(accessToken, team.id, project.id);
        setFeedback({
          type: 'success',
          message: `Proyecto desasignado correctamente del equipo "${team.name}".`,
        });
      }

      // Re-fetch projects for this team to update state
      const updatedProjects = await listTeamProjects(accessToken, team.id);
      setTeamProjectsMap((prev) => ({
        ...prev,
        [team.id]: updatedProjects,
      }));
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo actualizar la asignación del proyecto.',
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
            Proyecto: <span className="text-[var(--text-primary)] font-bold">{project?.name}</span>. Marca o desmarca equipos para asignar/desasignar el proyecto.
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
            placeholder="Buscar equipos por nombre..."
            className="h-12 rounded-[var(--radius-lg)] bg-[var(--surface-base)]"
          />

          <div className="max-h-[50vh] min-h-[280px] overflow-y-auto pr-1">
            {isTeamsLoading ? (
              <Loading message="Cargando equipos..." className="py-12" />
            ) : teams.length === 0 ? (
              <AdminEmptyState
                icon={<Inbox size={24} aria-hidden="true" />}
                title="Sin equipos encontrados"
                description="Ajusta la búsqueda para encontrar equipos disponibles."
                minHeightClassName="min-h-[250px]"
              />
            ) : (
              <div className="space-y-[var(--space-3)]">
                {teams.map((team) => {
                  const isMutating = mutatingTeamId === team.id;
                  const teamProjects = teamProjectsMap[team.id] ?? [];
                  const isLinked = teamProjects.some(
                    (p) => p.projectId === project?.id && p.active
                  );

                  return (
                    <div
                      key={team.id}
                      className={cn(
                        'flex items-center gap-[var(--space-4)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-xs)] transition-colors',
                        isLinked && 'border-[var(--color-brand-500)] bg-[var(--color-brand-50)]/50'
                      )}
                    >
                      <div className="flex shrink-0 items-center justify-center w-8">
                        <Checkbox
                          checked={isLinked}
                          disabled={isProjectsLoading || isMutating}
                          onChange={() => handleToggleLink(team, !isLinked)}
                          aria-label={`Asignar a ${team.name}`}
                        />
                      </div>

                      <div className="min-w-0 flex-1 px-[var(--space-2)]">
                        <p className="break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">
                          {team.name}
                        </p>
                        {team.description && (
                          <p className="truncate text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)] mt-0.5">
                            {team.description}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 justify-end w-8">
                        {isMutating && <Loading message="" className="w-5 h-5" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-[var(--space-6)] py-[var(--space-4)]">
          <p className="text-[length:var(--text-xs)] font-bold text-[var(--text-muted)]">
            {teamsPage ? `${teamsPage.totalElements} equipos` : 'Cargando equipos'}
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
      </ModalContent>
    </Modal>
  );
}
