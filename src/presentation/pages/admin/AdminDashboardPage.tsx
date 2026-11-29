import { ChevronRight, ClipboardList, Layers } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useMediaQuery } from 'react-responsive';
import { isMobile } from 'react-device-detect';
import type { EventCallSummary } from '@domain';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { Badge } from '@presentation/components/ui/Badge';
import { Button } from '@presentation/components/ui/Button';
import { Card } from '@presentation/components/ui/Card';
import { useAdminCallDashboard } from '@presentation/hooks/admin/useAdminCallDashboard';

const dateFormat = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const monthFormat = new Intl.DateTimeFormat('es-PE', { month: 'short', timeZone: 'UTC' });
const callPath = (call: EventCallSummary) => `/admin/events/editions/${call.editionId}/calls`;
const actionStyle = 'normal-case tracking-normal rounded-[var(--radius-md)] text-sm';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { calls, callTotal, pending, loading, callsFailed } = useAdminCallDashboard();
  const compact = useMediaQuery({ maxWidth: 767 }) || isMobile;
  const featured = calls[0];
  const summary = [
    callTotal === undefined ? null : callTotal === 1 ? '1 postulación' : `${callTotal} postulaciones`,
    featured?.endDate ? `Cierra el ${dateFormat.format(new Date(featured.endDate))}` : null,
  ].filter(Boolean).join(' · ');

  const actions = [
    {
      icon: ClipboardList,
      label: pending === 1 ? '1 postulación por revisar' : pending === undefined
        ? 'Postulaciones por revisar' : pending === 0 ? 'Sin postulaciones por revisar' : `${pending} postulaciones por revisar`,
      action: 'Revisar postulaciones',
      href: '/admin/postulaciones?status=SUBMITTED',
    },
    { icon: Layers, label: 'Asignaciones de asesores', action: 'Gestionar asignaciones', href: '/admin/projects/assignments' },
  ];

  return (
    <PageWrapper className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,2.15fr)_minmax(0,1fr)]">
        <Card className="grid min-w-0 overflow-hidden border border-[var(--border-default)] p-0 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <img
            src="/admin-call-cover.jpg"
            alt=""
            width={1000}
            height={666}
            className="aspect-[16/9] w-full object-cover md:aspect-auto md:h-full md:min-h-72"
          />
          <div className="flex min-w-0 flex-col items-start justify-center gap-3 p-5 md:p-6">
            {featured ? (
              <>
                <h1 className="break-words text-2xl font-bold leading-tight lg:text-3xl">{featured.title}</h1>
                <Badge variant="warning" appearance="soft">Convocatoria abierta</Badge>
                {summary && <p className="text-sm text-[var(--text-secondary)]">{summary}</p>}
                <Button type="button" className={`${actionStyle} mt-3`} fullWidth={compact} onClick={() => navigate(callPath(featured))}>
                  Gestionar convocatoria
                </Button>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-bold">Convocatorias</h1>
                <p role="status" className="text-sm text-[var(--text-secondary)]">
                  {loading ? 'Cargando convocatorias…' : callsFailed ? 'No se pudieron cargar las convocatorias.' : 'No hay convocatorias abiertas.'}
                </p>
                <Button type="button" className={actionStyle} fullWidth={compact} onClick={() => navigate('/admin/events/editions')}>
                  Ver ediciones
                </Button>
              </>
            )}
          </div>
        </Card>
        <Card className="min-w-0 border border-[var(--border-default)] p-5">
          <h2 className="text-xl font-bold">Próximos cierres</h2>
          {calls.length ? (
            <ul className="mt-2 divide-y divide-[var(--border-default)]">
              {calls.map((call) => {
                const date = call.endDate ? new Date(call.endDate) : null;
                return (
                  <li key={call.id} className="flex items-center gap-3 py-3">
                    {date && (
                      <time dateTime={call.endDate ?? undefined} aria-label={dateFormat.format(date)} className="w-14 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] text-center font-bold shadow-[var(--shadow-xs)]">
                        <span className="block bg-[color-mix(in_srgb,var(--color-success)_64%,var(--color-brand-800))] py-0.5 text-xl text-[var(--text-inverse)]">{String(date.getUTCDate()).padStart(2, '0')}</span>
                        <span className="block py-0.5 text-xs uppercase">{monthFormat.format(date).replace('.', '')}</span>
                      </time>
                    )}
                    <div className="min-w-0">
                      <p className="break-words font-bold">{call.title}</p>
                      <Link to={callPath(call)} aria-label={`Ver convocatoria: ${call.title}`} className="inline-flex items-center gap-1 text-sm font-semibold text-[color-mix(in_srgb,var(--color-success)_55%,var(--color-brand-800))] underline">
                        Ver convocatoria <ChevronRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-[var(--text-secondary)]">{loading ? 'Consultando fechas…' : callsFailed ? 'No se pudieron consultar los cierres.' : 'No hay cierres próximos.'}</p>
          )}
        </Card>
      </div>

      <Card className="border border-[var(--border-default)] p-5">
        <h2 className="text-xl font-bold">Requieren atención</h2>
        <ul className="mt-2 divide-y divide-[var(--border-default)]">
          {actions.map(({ icon: Icon, label, action, href }) => (
            <li key={href} className="grid gap-2 py-3 sm:grid-cols-[1fr_15rem] sm:items-center">
              <div className="flex items-center gap-3">
                <Icon size={20} aria-hidden="true" className="shrink-0 text-[var(--color-success)]" />
                <span>{label}</span>
              </div>
              <Button type="button" className={actionStyle} fullWidth onClick={() => navigate(href)}>{action}</Button>
            </li>
          ))}
        </ul>
      </Card>
    </PageWrapper>
  );
}
