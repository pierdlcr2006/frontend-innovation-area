import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutGrid, List, Search } from 'lucide-react';
import { useMediaQuery } from 'react-responsive';
import { isMobile } from 'react-device-detect';
import { AdminDataTableFooter } from '@presentation/components/admin/AdminTable';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { Button } from '@presentation/components/ui/Button';
import { Card } from '@presentation/components/ui/Card';
import { Input } from '@presentation/components/ui/Input';
import { Loading } from '@presentation/components/ui/Spinner';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@presentation/components/ui/Select';
import { ProjectCover } from '@presentation/components/admin/ProjectCover';
import { PROJECT_STATUS_OPTIONS, ProjectStatusBadge } from '@presentation/components/admin/AdminStatusBadge';
import { useStudentProjects } from '@presentation/hooks/participant/useStudentWorkspace';
import { useProjectsStore } from '@infrastructure/store/useProjectsStore';
import { cn } from '@shared/utils';

const modes = [
  { id: 'grid', label: 'Cuadrícula', Icon: LayoutGrid },
  { id: 'list', label: 'Lista', Icon: List },
] as const;

export function ProjectsPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const mode = useProjectsStore((state) => state.viewMode);
  const setMode = useProjectsStore((state) => state.setViewMode);
  const isCompact = useMediaQuery({ maxWidth: 639 }) || isMobile;
  const projects = useStudentProjects(page, search, status === 'all' ? '' : status);
  const list = mode === 'list';
  const total = projects.data?.totalElements;
  const hasFilters = Boolean(search.trim() || status !== 'all');

  const clearFilters = () => {
    setSearch('');
    setStatus('all');
    setPage(0);
  };

  return (
    <PageWrapper breadcrumbs={[{ label: 'Mis proyectos', active: true }]} className="space-y-5 pb-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">Mis proyectos</h1>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-[1_1_16rem] sm:max-w-sm">
          <Input type="search" aria-label="Buscar proyecto" placeholder="Buscar proyecto"
            icon={<Search size={18} aria-hidden="true" />} value={search}
            className="h-11 rounded-[var(--radius-md)] ring-1 ring-inset ring-[var(--border-default)]"
            onChange={(event) => { setSearch(event.target.value); setPage(0); }} />
        </div>
        <Select value={status} onValueChange={(value) => { setStatus(value); setPage(0); }}>
          <SelectTrigger aria-label="Filtrar por estado" className="h-11 min-w-0 flex-[1_1_10rem] rounded-[var(--radius-md)] sm:max-w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            {PROJECT_STATUS_OPTIONS.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
          </SelectContent>
        </Select>
        <div role="group" aria-label="Vista de proyectos" className="ml-auto inline-flex shrink-0 gap-2">
          {modes.map(({ id, label, Icon }) => {
            const selected = list ? id === 'list' : id === 'grid';
            return <Button key={id} type="button" variant="ghost" size="sm" title={label}
              aria-label={label} aria-pressed={selected} onClick={() => setMode(id)}
              className={cn('mentor-raised-action h-10 w-10 rounded-full px-0 focus-visible:z-10', selected && 'bg-[var(--color-accent-400)]/25 text-[var(--text-primary)]')}>
              <Icon size={20} aria-hidden="true" />
            </Button>;
          })}
        </div>
      </div>

      {total !== undefined && <p role="status" className="text-sm font-medium text-[var(--text-secondary)]">
        {total} {total === 1 ? 'proyecto' : 'proyectos'}
      </p>}
      {projects.loading && <Loading message="Cargando proyectos…" />}
      {projects.failed && <FeedbackAlert type="error" message="No se pudieron cargar tus proyectos." />}
      {total === 0 && <Card className="space-y-3 border border-[var(--border-default)]">
        <h2 className="font-bold">{hasFilters ? 'No hay proyectos con esos filtros' : 'Aún no tienes proyectos vinculados'}</h2>
        {hasFilters ? <Button type="button" variant="outlined" size="sm" className="mentor-raised-action" onClick={clearFilters}>Limpiar filtros</Button>
          : <Link className="inline-block underline underline-offset-4" to="/postulaciones">Ver mis postulaciones</Link>}
      </Card>}
      <div className={cn('grid gap-4', list ? 'max-w-[58rem]' : 'max-w-[25rem] sm:max-w-[51rem] sm:grid-cols-2')}>
        {projects.data?.content.map(project => (
          <Card key={project.id} className={cn(
            'flex min-w-0 flex-col overflow-hidden border border-[var(--border-default)] bg-[var(--surface-base)] p-0',
            list && !isCompact && 'sm:grid sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]',
          )}>
            <ProjectCover project={project} className={cn('rounded-none', list ? 'h-24 sm:h-full sm:min-h-28' : 'h-32 sm:h-40')} />
            <div className="flex min-w-0 flex-1 flex-col items-start gap-2.5 p-4">
              <div className="flex w-full flex-wrap items-start justify-between gap-x-3 gap-y-2">
                <h2 className="min-w-0 flex-[1_1_10rem] break-words text-lg font-extrabold leading-tight text-[var(--text-primary)] sm:text-xl">{project.name}</h2>
                <ProjectStatusBadge status={project.status} className="shrink-0" />
              </div>
              {project.executiveSummary && <p className="line-clamp-2 break-words text-sm text-[var(--text-secondary)]">{project.executiveSummary}</p>}
              <Link to={`/projects/${project.id}`} aria-label={`Ver proyecto: ${project.name}`}
                className="mentor-raised-action mentor-raised-action--navy mt-auto inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--color-brand-500)] px-4 py-2 text-sm font-bold text-[var(--text-inverse)] hover:bg-[var(--color-brand-600)]">
                Ver proyecto <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
      {projects.data && projects.data.totalPages > 1 && <AdminDataTableFooter label="proyectos"
        totalItems={projects.data.totalElements} page={projects.data.page} size={projects.data.size}
        totalPages={projects.data.totalPages} first={projects.data.first} last={projects.data.last}
        variant="card" onPageChange={setPage} />}
    </PageWrapper>
  );
}
