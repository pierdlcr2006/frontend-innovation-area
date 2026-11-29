import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useMediaQuery } from 'react-responsive';
import { isMobileOnly } from 'react-device-detect';
import { AdminDataTableFooter } from '@presentation/components/admin/AdminTable';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { useSearchParams } from 'react-router-dom';
import { ProjectCover } from '@presentation/components/admin/ProjectCover';
import { ProjectScheduleChart } from '@presentation/components/projects/ProjectScheduleChart';
import { useStudentProjects, useStudentResource } from '@presentation/hooks/participant/useStudentWorkspace';
import { container } from '@infrastructure/di/container';
import { Loading } from '@presentation/components/ui/Spinner';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Card } from '@presentation/components/ui/Card';
import { Button } from '@presentation/components/ui/Button';
import { Input } from '@presentation/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@presentation/components/ui/Select';
import { cn } from '@shared/utils';

const homeCrumb = { label: 'Inicio', href: '/dashboard' };
const scheduleCrumb = { label: 'Cronograma', href: '/plan/cronograma' };
const pageSizes = [2, 3, 6, 12];
const loadLines = () => container.innovationLines.list.execute();

export function CronogramaPage() {
  const [params, setParams] = useSearchParams();
  const projectId = params.get('proyecto');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(3);
  const compactScreen = useMediaQuery({ maxWidth: 639 }) || isMobileOnly;
  const listing = useStudentProjects(page, search, '', size, category === 'all' ? undefined : category);
  const lines = useStudentResource(loadLines);
  const loadDetail = useMemo(() => projectId
    ? (signal: AbortSignal) => container.projects.getById.execute(projectId, signal)
    : undefined, [projectId]);
  const detail = useStudentResource(loadDetail);
  const visible = listing.data?.content ?? [];
  const totalPages = listing.data?.totalPages ?? 0;
  const feature = !compactScreen && size === 3 && visible.length === 3;

  if (projectId) {
    return (
      <div className="min-h-full bg-[var(--surface-base)]">
        <PageWrapper animateEntrance={false} className="min-w-0"
          breadcrumbs={[homeCrumb, scheduleCrumb, { label: detail.data?.name ?? 'Detalle del proyecto', active: true }]}>
          {detail.loading && <Loading message="Cargando etapas…" />}
          {detail.failed && <FeedbackAlert type="error" message="No se pudo cargar el proyecto." />}
          {detail.data && <>
            <h1 className="break-words text-2xl font-extrabold sm:text-3xl">{detail.data.name}</h1>
            <ProjectScheduleChart key={projectId} stages={detail.data.stages}
                image={<ProjectCover project={detail.data} className="h-full w-full rounded-none" />} />
          </>}
        </PageWrapper>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[var(--surface-base)]">
      <PageWrapper animateEntrance={false} className="pb-10 [&>.content-section]:gap-4"
        breadcrumbs={[homeCrumb, { label: scheduleCrumb.label, active: true }]}>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,1fr)] lg:grid-cols-[minmax(0,1fr)_16rem]">
          <Input type="search" aria-label="Buscar por nombre" placeholder="Buscar por nombre"
            icon={<Search size={18} aria-hidden="true" />} value={search}
            className="rounded-[var(--radius-md)]"
            onChange={(event) => { setSearch(event.target.value); setPage(0); }} />
          <Select value={category} onValueChange={(value) => { setCategory(value); setPage(0); }}>
            <SelectTrigger aria-label="Filtrar por categoría" size="lg" className="h-[50px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorías</SelectItem>
              {lines.data?.map(({ code, name }) => <SelectItem key={code} value={code}>{name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {lines.failed && <FeedbackAlert type="error" message="No se pudieron cargar las categorías." />}
        {listing.loading && <Loading message="Cargando proyectos…" />}
        {listing.failed && <FeedbackAlert type="error" message="No se pudieron cargar los proyectos." />}
        {listing.data && (visible.length ? (
          <div className={cn('grid gap-4', !compactScreen && 'sm:grid-cols-2',
            !compactScreen && size === 6 && 'lg:grid-cols-3',
            !compactScreen && size === 12 && 'lg:grid-cols-3 xl:grid-cols-4')}>
            {visible.map((project, index) => (
              <Card key={project.id} className={cn('flex min-w-0 flex-col overflow-hidden border border-[var(--border-default)] bg-[var(--surface-base)] p-0',
                feature && index === 0 && 'row-span-2')}>
                <ProjectCover project={project}
                  className={cn('rounded-none', size === 12 ? 'h-24' : size === 6 ? 'h-32' : 'h-40',
                    feature && index === 0 && 'flex-1 sm:min-h-0')} />
                <div className="flex min-w-0 items-center justify-between gap-3 p-3 sm:p-4">
                  <div className="min-w-0">
                    <h2 className={cn('break-words font-extrabold leading-tight', size >= 6 ? 'text-sm' : 'text-lg')}>{project.name}</h2>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{lines.data?.find(({ id }) => id === project.innovationLineId)?.name ?? 'Sin categoría'}</p>
                  </div>
                  <Button type="button" variant="navy" size="sm" aria-label={`Ver hitos de ${project.name}`}
                    className="mentor-raised-action mentor-raised-action--navy size-10 shrink-0 px-0"
                    onClick={() => setParams({ proyecto: project.id })}>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="space-y-3 border border-[var(--border-default)]">
            <p className="text-sm text-[var(--text-secondary)]">No hay proyectos que coincidan con la búsqueda.</p>
            <Button variant="outlined" size="sm" onClick={() => { setSearch(''); setCategory('all'); setPage(0); }}>Limpiar filtros</Button>
          </Card>
        ))}

        <AdminDataTableFooter label="proyectos" totalItems={listing.data?.totalElements ?? 0} page={page} size={size}
          totalPages={totalPages} first={page === 0} last={page >= totalPages - 1}
          isLoading={listing.loading} variant="card" pageSizeOptions={pageSizes} pageSizeUnit="tarjetas"
          onPageChange={setPage} onSizeChange={(value) => { setSize(value); setPage(0); }} />
      </PageWrapper>
    </div>
  );
}
