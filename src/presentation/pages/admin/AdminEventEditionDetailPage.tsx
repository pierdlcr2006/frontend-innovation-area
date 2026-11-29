import { useNavigate, useParams } from 'react-router-dom';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Loading } from '../../components/ui/Spinner';
import { useEventEditions } from '../../hooks/admin/useEventEditions';

const START_OF_TODAY = new Date(new Date().setHours(0, 0, 0, 0)).getTime();

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function isPast(endDate?: string | null): boolean {
  const end = endDate ? new Date(endDate).getTime() : NaN;
  return !Number.isNaN(end) && end < START_OF_TODAY;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-xs)]">
      <p className="text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">{label}</p>
      <div className="mt-1 text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">{children}</div>
    </div>
  );
}

export function AdminEventEditionDetailPage() {
  const { editionId } = useParams<{ editionId: string }>();
  const navigate = useNavigate();
  const editions = useEventEditions();
  const edition = editions.editions.find((item) => item.id === editionId) ?? null;

  if (editions.isLoading && !edition) {
    return (
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Ediciones', href: '/admin/events/editions' },
          { label: 'Cargando detalle...', active: true },
        ]}
        className="pb-20"
      >
        <Loading message="Cargando detalles de la edición..." />
      </PageWrapper>
    );
  }

  if (!edition) {
    return (
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Ediciones', href: '/admin/events/editions' },
          { label: 'Edición no encontrada', active: true },
        ]}
        className="pb-20"
      >
        <div className="rounded-[var(--radius-lg)] bg-[var(--surface-base)] p-[var(--space-6)] text-center shadow-[var(--shadow-card)]">
          <p className="font-bold text-[var(--text-secondary)]">La edición solicitada no existe o no se pudo cargar.</p>
          <Button type="button" variant="navy" onClick={() => navigate('/admin/events/editions')} className="mt-4 h-10 px-5 text-xs font-bold">
            Volver a ediciones
          </Button>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Ediciones', href: '/admin/events/editions' },
        { label: edition.name, href: `/admin/events/editions/${edition.id}/edit` },
        { label: 'Detalle', active: true },
      ]}
      className="pb-20"
    >
      <div className="flex flex-col gap-[var(--space-5)]">
        <Card className="space-y-[var(--space-4)]">
          <div className="border-b border-[var(--border-subtle)] pb-[var(--space-4)]">
            <h2 className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
              Detalle de la edición
            </h2>
            <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
              Información de la edición y su evento.
            </p>
          </div>

          <div className="mb-[var(--space-4)] flex flex-wrap items-center gap-[var(--space-2)]">
            <span className="text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{edition.event.name}</span>
            <Badge variant="neutral" size="sm" appearance="soft">{edition.status}</Badge>
          </div>

          <div className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Nombre de la edición">{edition.name}</Field>
            </div>
            <Field label="Año">{edition.year}</Field>
            <Field label="Periodo">{edition.period}</Field>
            <Field label="Fecha de inicio">{formatDate(edition.startDate)}</Field>
            <Field label="Fecha de fin">{formatDate(edition.endDate)}</Field>
            <div className="sm:col-span-2">
              <Field label="Vigencia">
                {isPast(edition.endDate) ? (
                  <Badge variant="neutral" size="sm" appearance="soft">Pasada</Badge>
                ) : (
                  <Badge variant="success" size="sm" appearance="soft">Vigente</Badge>
                )}
              </Field>
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="button" variant="outlined" onClick={() => navigate('/admin/events/editions')} className="h-10 border-transparent px-5 text-xs font-bold shadow-[var(--shadow-card)]">
            Volver a ediciones
          </Button>
        </div>
      </div>
    </PageWrapper>
  );
}

export default AdminEventEditionDetailPage;
