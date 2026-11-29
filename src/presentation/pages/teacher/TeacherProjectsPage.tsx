import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { isMobileOnly } from 'react-device-detect';
import { useMediaQuery } from 'react-responsive';
import { FolderKanban, Search } from 'lucide-react';
import { AdminEmptyState } from '@presentation/components/admin/AdminEmptyState';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { MentorProjectCard } from '@presentation/components/teacher/MentorProjectCard';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import { AdminDataTableFooter } from '@presentation/components/admin/AdminTable';
import { AdminSelectField } from '@presentation/components/admin/AdminSelectField';
import { PROJECT_STATUS_OPTIONS } from '@presentation/components/admin/AdminStatusBadge';
import { Button } from '@presentation/components/ui/Button';
import { Input } from '@presentation/components/ui/Input';
import { useMentorProjectPage } from '@presentation/hooks/teacher/useMentorProjectPage';
import { readTeacherRecordId, teacherProjectFollowUpPath } from '@presentation/hooks/teacher/useTeacherRecordLink';
import { cn } from '@shared/utils';
import { mentorCardGrid, mentorCardGridWide } from '@presentation/components/teacher/mentorCardGrid';

const statuses = [{ value: 'ALL', label: 'Todos los estados' }, ...PROJECT_STATUS_OPTIONS];
const pageSizes = [4, 8, 12];

function TeacherProjectList() {
  const [searchInput, setSearchInput] = useState('');
  const [q, setQuery] = useState('');
  const [status, setStatus] = useState('ALL');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(pageSizes[0]);
  const { result, isLoading, error } = useMentorProjectPage({ q, status: status === 'ALL' ? undefined : status, page, size });
  const projects = result?.content ?? [];
  const hasFilters = Boolean(q) || status !== 'ALL';
  const isNarrow = useMediaQuery({ maxWidth: 767 });

  return (
    <PageWrapper
      animateEntrance={false}
      className="@container min-h-full max-w-none bg-[var(--sidebar-bg)]"
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Mis proyectos asesorados', active: true }]}
    >
      {error && <FeedbackAlert type="error" message={error} />}
      <form aria-label="Filtros de proyectos asesorados" className="flex w-full flex-wrap items-end gap-[var(--space-3)]"
        onSubmit={(event) => { event.preventDefault(); setQuery(searchInput.trim()); setPage(0); }}
      >
        <div className="w-full min-w-0 sm:max-w-[34rem] sm:flex-[1_1_20rem]">
          <Input type="search" label="Buscar proyecto" labelClassName="block" aria-label="Buscar proyecto" placeholder="Nombre del proyecto o equipo"
            maxLength={120} icon={<Search size={16} aria-hidden="true" />} value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <AdminSelectField label="Estado" className="flex w-full flex-col gap-1.5 space-y-0 sm:w-56" value={status} options={statuses}
          onChange={(value) => { setStatus(value); setPage(0); }}
        />
        <Button type="submit" variant="navy" className="mentor-raised-action mentor-raised-action--navy h-[50px] normal-case tracking-normal">Buscar</Button>
        {(hasFilters || searchInput) && (
          <Button type="button" variant="ghost" className="h-[50px] normal-case tracking-normal"
            onClick={() => { setSearchInput(''); setQuery(''); setStatus('ALL'); setPage(0); }}
          >Limpiar filtros</Button>
        )}
      </form>
      {isLoading ? (
        <div role="status" aria-label="Cargando proyectos asesorados" className={cn(mentorCardGrid, mentorCardGridWide)}>
          <Skeleton aria-hidden="true" className="h-64 w-full motion-reduce:animate-none" />
          <Skeleton aria-hidden="true" className="h-64 w-full motion-reduce:animate-none" />
        </div>
      ) : projects.length === 0 ? (
        !error && <AdminEmptyState icon={<FolderKanban size={30} />}
          title={hasFilters ? 'Sin resultados' : 'Aún no asesoras proyectos'}
          description={hasFilters ? 'Prueba otra búsqueda o cambia el estado.' : 'Los proyectos aparecen aquí cuando aceptas una asignación de mentoría.'}
        />
      ) : (
        <ul role="list" aria-label="Proyectos asesorados" className={cn(mentorCardGrid, projects.length > 1 && mentorCardGridWide)}>
          {projects.map((project) => (
            <li key={project.projectId} className="min-w-0">
              <MentorProjectCard project={project} compactAction={isMobileOnly || isNarrow} />
            </li>
          ))}
        </ul>
      )}
      {result && result.totalElements > 0 && (
        <AdminDataTableFooter label="proyectos" totalItems={result.totalElements} page={result.page} size={result.size}
          totalPages={result.totalPages} first={result.first} last={result.last} variant="card"
          pageSizeOptions={pageSizes} pageSizeUnit="tarjetas" onPageChange={setPage}
          onSizeChange={(value) => { setSize(value); setPage(0); }}
        />
      )}
    </PageWrapper>
  );
}

export function TeacherProjectsPage() {
  const [params] = useSearchParams();
  const projectId = readTeacherRecordId(params, 'projectId');
  const stageId = readTeacherRecordId(params, 'stageId');
  return projectId ? <Navigate to={teacherProjectFollowUpPath(projectId, stageId)} replace /> : <TeacherProjectList />;
}
