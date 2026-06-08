import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Eye, Inbox, FileText, Users } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Loading } from '../../components/ui/Spinner';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import {
  ApplicationStatusBadge,
  applicationOriginText,
  APPLICATION_STATUS_OPTIONS,
  APPLICATION_ORIGIN_OPTIONS,
} from '../../components/admin/AdminStatusBadge';
import { MyApplicationDetailModal } from '../../components/participant/MyApplicationDetailModal';
import { useMyApplications } from '../../hooks/participant/useMyApplications';
import type { ApplicationSummary } from '@domain';

const STATUS_FILTERS = [{ value: 'all', label: 'Todos los estados' }, ...APPLICATION_STATUS_OPTIONS];
const ORIGIN_FILTERS = [{ value: 'all', label: 'Todos los orígenes' }, ...APPLICATION_ORIGIN_OPTIONS];

function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

/**
 * Postulaciones del participante: vista de solo historial. La acción única por
 * card es "Ver detalle". Editar y retirar viven en el detalle de la convocatoria
 * (donde se conoce el estado por edición).
 */
export function MyApplicationsPage() {
  const apps = useMyApplications();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [originFilter, setOriginFilter] = useState('all');
  const [detailTarget, setDetailTarget] = useState<ApplicationSummary | null>(null);

  useEffect(() => {
    void apps.reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return apps.applications.filter((a) => {
      if (statusFilter !== 'all' && String(a.status).toUpperCase() !== statusFilter) return false;
      if (originFilter !== 'all' && String(a.originType).toUpperCase() !== originFilter) return false;
      if (term && !(a.title.toLowerCase().includes(term) || a.status.toLowerCase().includes(term))) return false;
      return true;
    });
  }, [apps.applications, search, statusFilter, originFilter]);

  const hasActiveFilters = Boolean(search.trim()) || statusFilter !== 'all' || originFilter !== 'all';

  return (
    <>
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Postulaciones', active: true },
        ]}
        className="pb-20 space-y-6"
      >
        <AdminToolbar
          search={{
            ariaLabel: 'Buscar postulaciones',
            value: search,
            placeholder: 'Buscar por título o estado',
            onChange: setSearch,
          }}
          filters={[
            {
              ariaLabel: 'Filtrar por estado',
              value: statusFilter,
              placeholder: 'Estado',
              options: STATUS_FILTERS,
              onChange: setStatusFilter,
            },
            {
              ariaLabel: 'Filtrar por origen',
              value: originFilter,
              placeholder: 'Origen',
              options: ORIGIN_FILTERS,
              onChange: setOriginFilter,
            },
          ]}
        />

        {apps.error && <FeedbackAlert type="error" message={apps.error} />}

        <section className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2 xl:grid-cols-3">
          {apps.isLoading ? (
            <Loading message="Cargando tus postulaciones..." className="col-span-full" />
          ) : filtered.length === 0 ? (
            <div className="md:col-span-2 xl:col-span-3">
              <AdminEmptyState
                icon={<Inbox size={24} aria-hidden="true" />}
                title={hasActiveFilters ? 'Sin resultados' : 'Aún no tienes postulaciones'}
                description={hasActiveFilters ? 'No encontramos postulaciones que coincidan con los filtros.' : 'Tus postulaciones aparecerán aquí.'}
                minHeightClassName="min-h-[320px]"
              />
            </div>
          ) : (
            filtered.map((app) => (
              <Card
                key={app.id}
                className="flex min-h-[180px] flex-col gap-[var(--space-3)] border-none p-[var(--space-4)] shadow-[0px_8px_30px_rgba(30,39,63,0.06)]"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-[var(--space-2)]">
                    <Badge variant="role" size="sm" appearance="soft">{applicationOriginText(app.originType)}</Badge>
                    <ApplicationStatusBadge status={app.status} size="sm" />
                  </div>
                  <h2 className="mt-2 break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{app.title}</h2>
                  <p className="mt-1.5 inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1"><CalendarDays size={13} aria-hidden="true" /> {formatDate(app.createdAt)}</span>
                    <span className="inline-flex items-center gap-1"><Users size={13} aria-hidden="true" /> {app.memberCount}</span>
                    <span className="inline-flex items-center gap-1"><FileText size={13} aria-hidden="true" /> {app.documentCount}</span>
                  </p>
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-[var(--space-2)] pt-[var(--space-2)]">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDetailTarget(app)}
                    className="min-h-10 gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] normal-case text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                  >
                    <Eye size={14} aria-hidden="true" /> Ver detalle
                  </Button>
                </div>
              </Card>
            ))
          )}
        </section>
      </PageWrapper>

      <MyApplicationDetailModal
        open={detailTarget !== null}
        onOpenChange={(open) => { if (!open) setDetailTarget(null); }}
        application={detailTarget}
      />
    </>
  );
}

export default MyApplicationsPage;
