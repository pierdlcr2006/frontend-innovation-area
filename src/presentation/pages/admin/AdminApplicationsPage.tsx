import { AdminFormModal } from '@presentation/components/admin/AdminFormModal';
import { Button } from '@presentation/components/ui/Button';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Eye, FilePen, Inbox, Sparkles } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { AdminDataTable, AdminDataTableFooter } from '../../components/admin/AdminTable';
import type { AdminDataTableColumn } from '../../components/admin/AdminTable';
import { AdminRowActions } from '../../components/admin/AdminRowActions';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { Card } from '../../components/ui/Card';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import {
  ApplicationStatusBadge,
  applicationOriginText,
  APPLICATION_STATUS_OPTIONS,
  APPLICATION_ORIGIN_OPTIONS,
} from '../../components/admin/AdminStatusBadge';
import { Badge } from '../../components/ui/Badge';
import { ApplicationDetailModal } from '../../components/admin/ApplicationDetailModal';
import { ApplicationReviewModal } from '../../components/admin/ApplicationReviewModal';
import { IntelligenceChat } from '../../components/admin/intelligence/IntelligenceChat';
import { useAdminApplications } from '../../hooks/admin/useAdminApplications';
import { ApiClientError } from '@shared/errors';
import { getInnovationLineLabel } from '@shared/utils';
import type { ApplicationDetail, ApplicationSummary } from '@domain';
import type { ApplicationSearchParams, CreateProjectPayload, ReviewApplicationInput } from '@application/dtos';

type FeedbackState = { type: 'success' | 'error'; message: string } | null;

const STATUS_FILTERS = [{ value: 'all', label: 'Todos los estados' }, ...APPLICATION_STATUS_OPTIONS];
const ORIGIN_FILTERS = [{ value: 'all', label: 'Todos los orígenes' }, ...APPLICATION_ORIGIN_OPTIONS];
const CAMPUSES = [
  { value: 'all', label: 'Todas las sedes' },
  { value: 'LIMA', label: 'Lima' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];
const INNOVATION_LINES = [
  { value: 'all', label: 'Todas las líneas' },
  { value: 'SUSTAINABILITY', label: 'Sostenibilidad' },
  { value: 'INDUSTRY_4_0', label: 'Industria 4.0' },
  { value: 'EDTECH', label: 'Tecnología Educativa' },
  { value: 'ENTREPRENEURSHIP', label: 'Emprendimiento' },
  { value: 'SOCIAL_INNOVATION', label: 'Innovación Social' },
];

function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

export function AdminApplicationsPage() {
  const navigate = useNavigate();
  const canConvert = useAuthStore(({ session }) => {
    const permissions = session?.user.permissions ?? [];
    return permissions.includes('APPLICATION_CONVERT_TO_PROJECT') && permissions.includes('PROJECT_CREATE');
  });
  const canOpenProject = useAuthStore(({ session }) => session?.user.permissions?.includes('PROJECT_READ') ?? false);
  const [conversion, setConversion] = useState<ApplicationDetail | null>(null);
  const conversionInitialData = useMemo(() => conversion ? ({
    name: conversion.title.slice(0, 180),
    description: [conversion.problem, conversion.solution].filter(Boolean).join('\n\n').slice(0, 2000),
    executiveSummary: (conversion.expectedImpact || conversion.solution || '').slice(0, 1200),
    campusCode: conversion.campusCode,
    careerCode: conversion.careerCode,
    innovationLineCode: conversion.innovationLineCode,
    visibility: 'INTERNAL',
  }) : undefined, [conversion]);
  const [openingProject, setOpeningProject] = useState(false);
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<ApplicationSearchParams>(() => ({
    page: 0,
    size: 10,
    status: searchParams.get('status') === 'SUBMITTED' ? 'SUBMITTED' : undefined,
  }));
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;

  const apps = useAdminApplications(filters);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<ApplicationSummary | null>(null);
  // Postulación seleccionada para el asistente IA (reemplaza el main de la página).
  const [aiApplication, setAiApplication] = useState<ApplicationSummary | null>(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const setFilter = (patch: Partial<ApplicationSearchParams>) =>
    setFilters((curr) => ({ ...curr, ...patch, page: 0 }));

  const linkedApplicationId = searchParams.get('applicationId');
  const { selectApplication } = apps;
  useEffect(() => {
    if (!linkedApplicationId) return;
    setIsDetailOpen(true);
    void selectApplication(linkedApplicationId);
  }, [linkedApplicationId, selectApplication]);

  const openDetail = (app: ApplicationSummary) => {
    void apps.selectApplication(app.id);
    setIsDetailOpen(true);
  };

  const openProject = (projectId: string) => navigate(`/admin/projects?projectId=${encodeURIComponent(projectId)}`);

  const openConvertedProject = async (applicationId: string) => {
    setOpeningProject(true);
    try {
      openProject(await apps.getConvertedProject(applicationId));
    } catch {
      setIsDetailOpen(false);
      setFeedback({ type: 'error', message: 'No se pudo abrir el proyecto vinculado.' });
    } finally {
      setOpeningProject(false);
    }
  };

  const handleConversion = async (input: CreateProjectPayload) => {
    if (!conversion) return null;
    const projectId = await apps.convert(conversion.id, input);
    openProject(projectId);
    return projectId;
  };

  const selectedApplication = apps.selected;

  const handleReview = async (input: ReviewApplicationInput) => {
    if (!reviewTarget) return null;
    try {
      await apps.review(reviewTarget.id, input);
      setFeedback({ type: 'success', message: 'Revisión registrada correctamente.' });
      return true;
    } catch (error) {
      setReviewTarget(null);
      const message = error instanceof ApiClientError && error.message ? error.message : 'No se pudo registrar la revisión.';
      setFeedback({ type: 'error', message });
      return null;
    }
  };

  // Una postulación retirada o en estado final ya no se puede evaluar.
  const EVALUATION_BLOCKED = ['WITHDRAWN', 'ACCEPTED', 'REJECTED', 'CONVERTED_TO_PROJECT'];

  const rowActions = (app: ApplicationSummary) => {
    const blocked = EVALUATION_BLOCKED.includes(String(app.status).toUpperCase());
    return (
      <AdminRowActions
        align="center"
        actions={[
          {
            key: 'review',
            label: 'Evaluar postulación',
            icon: <FilePen size={15} aria-hidden="true" />,
            disabled: blocked,
            tooltip: blocked ? 'No se puede evaluar (retirada o finalizada)' : undefined,
            onClick: () => setReviewTarget(app),
          },
          { key: 'view', label: 'Revisar postulación', icon: <Eye size={15} aria-hidden="true" />, onClick: () => openDetail(app) },
          { key: 'ai', label: 'Asistente IA', icon: <Sparkles size={15} aria-hidden="true" />, onClick: () => setAiApplication(app) },
        ]}
      />
    );
  };

  const columns = useMemo<AdminDataTableColumn<ApplicationSummary>[]>(() => [
    {
      key: 'title',
      header: 'Postulación',
      render: (app) => <p className="break-words text-sm font-black text-[var(--text-primary)]">{app.title}</p>,
    },
    {
      key: 'origin',
      header: 'Origen',
      render: (app) => <Badge variant="role" size="sm" appearance="soft">{applicationOriginText(app.originType)}</Badge>,
    },
    {
      key: 'status',
      header: 'Estado',
      headerClassName: 'text-center',
      cellClassName: 'flex justify-center',
      render: (app) => <ApplicationStatusBadge status={app.status} size="sm" />,
    },
    {
      key: 'campus',
      header: 'Sede',
      render: (app) => <span className="text-xs font-bold text-[var(--text-secondary)]">{app.campusCode || 'Sin sede'}</span>,
    },
    {
      key: 'line',
      header: 'Línea',
      render: (app) => app.innovationLineCode
        ? <Badge variant="neutral" size="sm" className="break-words text-xs font-bold">{getInnovationLineLabel(app.innovationLineCode)}</Badge>
        : <span className="text-xs italic text-[var(--text-muted)]">Ninguna</span>,
    },
    {
      key: 'meta',
      header: 'Equipo / Docs',
      headerClassName: 'text-center',
      cellClassName: 'flex justify-center',
      render: (app) => <span className="text-xs font-bold text-[var(--text-secondary)]">{app.memberCount} · {app.documentCount}</span>,
    },
    {
      key: 'submitted',
      header: 'Enviada',
      render: (app) => <span className="text-xs font-semibold text-[var(--text-secondary)]">{formatDate(app.submittedAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Acciones',
      headerClassName: 'text-center',
      cellClassName: 'flex justify-center',
      render: (app) => rowActions(app),
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], []);

  const emptyState = (
    <AdminEmptyState
      icon={<Inbox size={28} aria-hidden="true" />}
      title="Sin postulaciones"
      description="No se encontraron postulaciones con los criterios seleccionados."
      minHeightClassName="min-h-[320px]"
    />
  );

  const footer = apps.page.totalElements > 0 ? (
    <AdminDataTableFooter
      label="postulaciones"
      totalItems={apps.page.totalElements}
      page={apps.page.page}
      size={apps.page.size}
      totalPages={apps.page.totalPages}
      first={apps.page.first}
      last={apps.page.last}
      isLoading={apps.isLoading}
      variant={isNarrow ? 'card' : 'table'}
      onPageChange={(page) => setFilters((curr) => ({ ...curr, page }))}
    />
  ) : undefined;

  const renderCompactItem = (app: ApplicationSummary) => (
    <Card className="space-y-3 border border-[var(--border-subtle)] bg-[var(--surface-base)] p-5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="break-words text-base font-black text-[var(--text-primary)]">{app.title}</h3>
        <ApplicationStatusBadge status={app.status} size="sm" />
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-2 text-xs font-bold text-[var(--text-muted)]">
        <Badge variant="role" size="sm" appearance="soft">{applicationOriginText(app.originType)}</Badge>
        <span>{app.campusCode || 'Sin sede'}</span>
        <span>· {app.memberCount} integrantes · {app.documentCount} docs</span>
      </div>
      <div className="border-t border-[var(--border-subtle)] pt-3">{rowActions(app)}</div>
    </Card>
  );

  // Vista de chat IA embebida: reemplaza el main al pulsar la acción "Asistente IA"
  // de una fila. El RAG consulta el documento de propuesta indexado de la postulación.
  if (aiApplication) {
    return (
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Postulaciones', onClick: (e) => { e.preventDefault(); setAiApplication(null); } },
          { label: `${aiApplication.title} · Asistente IA`, active: true },
        ]}
        className="pb-6"
      >
        <IntelligenceChat key={aiApplication.id} applicationId={aiApplication.id} applicationName={aiApplication.title} />
      </PageWrapper>
    );
  }

  return (
    <>
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Postulaciones', active: true },
        ]}
        className="pb-20 space-y-6"
      >
        {feedback && (
          <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />
        )}

        <AdminToolbar
          separateFilters
          search={{
            ariaLabel: 'Buscar postulaciones',
            value: filters.q ?? '',
            placeholder: 'Buscar por título',
            onChange: (q) => setFilter({ q }),
          }}
          filters={[
            {
              ariaLabel: 'Filtrar por estado',
              value: filters.status || 'all',
              placeholder: 'Estado',
              options: STATUS_FILTERS,
              onChange: (value) => setFilter({ status: value === 'all' ? undefined : value }),
            },
            {
              ariaLabel: 'Filtrar por origen',
              value: filters.originType || 'all',
              placeholder: 'Origen',
              options: ORIGIN_FILTERS,
              onChange: (value) => setFilter({ originType: value === 'all' ? undefined : value }),
            },
            {
              ariaLabel: 'Filtrar por sede',
              value: filters.campusCode || 'all',
              placeholder: 'Sede',
              options: CAMPUSES,
              onChange: (value) => setFilter({ campusCode: value === 'all' ? undefined : value }),
            },
            {
              ariaLabel: 'Filtrar por línea',
              value: filters.innovationLineCode || 'all',
              placeholder: 'Línea',
              options: INNOVATION_LINES,
              onChange: (value) => setFilter({ innovationLineCode: value === 'all' ? undefined : value }),
            },
          ]}
        />

        {apps.error && <FeedbackAlert type="error" message={apps.error} />}

        <AdminDataTable
          cardClassName="admin-list-table--raised"
          items={apps.page.content}
          columns={columns}
          getRowKey={(app) => app.id}
          gridTemplateColumns="2fr 150px 150px 110px 1fr 120px 120px 130px"
          isCompact={isNarrow}
          renderCompactItem={renderCompactItem}
          isLoading={apps.isLoading}
          emptyState={emptyState}
          footer={footer}
        />
      </PageWrapper>

      <ApplicationDetailModal
        open={isDetailOpen}
        onOpenChange={(open) => {
          setIsDetailOpen(open);
          if (!open) apps.clearSelected();
        }}
        application={apps.selected}
        isLoading={apps.isLoadingDetail}
        error={apps.detailError}
        action={selectedApplication?.status === 'ACCEPTED' && canConvert ? (
          <Button type="button" variant="navy" className="mentor-raised-action mentor-raised-action--navy"
            onClick={() => { setConversion(selectedApplication); setIsDetailOpen(false); }}>
            Convertir en proyecto
          </Button>
        ) : selectedApplication?.status === 'CONVERTED_TO_PROJECT' && canOpenProject ? (
          <Button type="button" variant="navy" className="mentor-raised-action mentor-raised-action--navy"
            disabled={openingProject} onClick={() => void openConvertedProject(selectedApplication.id)}>
            Ver proyecto vinculado
          </Button>
        ) : undefined}
      />

      {conversion && (
        <AdminFormModal
          open
          onOpenChange={(open) => { if (!open) setConversion(null); }}
          type="project"
          convertApplication
          initialData={conversionInitialData}
          isSaving={apps.isMutating}
          onSubmit={handleConversion}
        />
      )}

      <ApplicationReviewModal
        open={reviewTarget !== null}
        onOpenChange={(open) => {
          if (!open) setReviewTarget(null);
        }}
        application={reviewTarget}
        isSaving={apps.isMutating}
        onSubmit={handleReview}
      />
    </>
  );
}

export default AdminApplicationsPage;
