import { useState, useRef, useMemo } from 'react';
import { PageWrapper } from '../../components/layout/PageWrapper.tsx';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Badge } from '../../components/ui/Badge.tsx';
import { Link } from 'react-router-dom';
import { ProjectCover } from '@presentation/components/admin/ProjectCover';
import { 
  History, 
  FileCheck, 
  Download, 
  ExternalLink, 
  ChevronRight,
  Award,
  Calendar,
  ClipboardCheck,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { OptionImageCard } from '../../components/ui/OptionImageCard.tsx';
import { container } from '@infrastructure/di/container';
import { AdminSelectField } from '@presentation/components/admin/AdminSelectField';
import { useMyProjects } from '@presentation/hooks/projects/useMyProjects';
import { useStudentResource } from '@presentation/hooks/participant/useStudentWorkspace';
import type { AdminProjectSummary, DeliverableEvaluation, ProjectDeliverable } from '@domain';
import { RubricTable } from '../../components/projects/RubricTable.tsx';
import { SearchInput } from '../../components/ui/SearchInput.tsx';
import { CertificatePreview } from '../../components/participant/CertificatePreview.tsx';
import type { CertificateView } from '@domain';

const TABS = [
  { 
    id: 'grades', 
    label: 'Calificaciones', 
    icon: ClipboardCheck, 
    description: 'Puntajes y Feedback',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop'
  },
  { 
    id: 'history', 
    label: 'Historial', 
    icon: History, 
    description: 'Proyectos Pasados',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&h=300&fit=crop'
  },
  { 
    id: 'certificates', 
    label: 'Certificados', 
    icon: Award, 
    description: 'Logros y Diplomas',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&h=300&fit=crop'
  },
];

export function TrayectoriaPage() {
  const [activeTab, setActiveTab] = useState('grades');
  const [historicalProject, setHistoricalProject] = useState<AdminProjectSummary>();
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from('.tray-content', { opacity: 0, x: -20, duration: 0.5, delay: 0.2, ease: 'power2.out' });
    gsap.from('.tray-sidebar', { opacity: 0, x: 20, duration: 0.5, delay: 0.3, ease: 'power2.out' });
  }, { scope: containerRef });

  return (
    <PageWrapper 
      breadcrumbs={[
        { label: 'INICIO', href: '/dashboard' },
        { label: 'Mi Trayectoria', active: true }
      ]}
      className="pb-20 pt-4 lg:pt-6"
    >
      <div ref={containerRef} className="flex flex-col lg:flex-row gap-12 items-start">
        
        {/* Main Content (Left) */}
        <div className="flex-1 min-w-0 w-full flex flex-col gap-8">

          {/* Tab Content */}
          <div className="tray-content min-h-[600px]">
            {activeTab === 'grades' && <GradesTab />}
            {activeTab === 'history' && <HistoryTab selectedProject={historicalProject} onSelectProject={setHistoricalProject} />}
            {activeTab === 'certificates' && <CertificatesTab />}
          </div>
        </div>

        {/* Navigation Sidebar (Right) */}
        <div className="tray-sidebar w-full lg:w-[340px] shrink-0 sticky top-10 flex flex-col gap-8">

            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">Ecosistema & Avances</h2>
              <div className="w-12 h-1 bg-[var(--text-primary)] rounded-full" />
            </div>

            <div className="flex flex-col gap-6">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Seleccionar Sección</h3>
              <div className="flex flex-col gap-5">
                {TABS.map((tab) => (
                  <OptionImageCard
                    key={tab.id}
                    title={tab.label}
                    subtitle={tab.description}
                    image={tab.image}
                    isActive={activeTab === tab.id}
                    onClick={() => {
                      setHistoricalProject(undefined);
                      setActiveTab(tab.id);
                    }}
                    activeIndicatorColor="white"
                  />
                ))}
              </div>
            </div>
          </div>
      </div>
    </PageWrapper>
  );
}

// ─── TAB 1: GRADES & FEEDBACK ───
type GradeRow = {
  projectId: string;
  projectName: string;
  milestone: string;
  evaluation: DeliverableEvaluation;
};

const decisions: Record<string, string> = {
  APPROVED: 'Aprobado',
  CHANGES_REQUESTED: 'Cambios solicitados',
};

const gradeDate = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'America/Lima' });

function GradesTab() {
  const { projects, isLoading } = useMyProjects();
  const [selected, setSelected] = useState<GradeRow>();
  const [query, setQuery] = useState('');
  const [projectId, setProjectId] = useState('all');
  const [decision, setDecision] = useState('all');
  const [attempt, setAttempt] = useState(0);
  const load = useMemo(() => {
    if (!projects.length) return undefined;
    return async (signal: AbortSignal) => {
      const results = await Promise.all(projects.map(async (project) => {
        const rows: GradeRow[] = [];
        let page = 0;
        let totalPages = 1;
        while (page < totalPages && !signal.aborted) {
          const result = await container.deliverables.list.execute(project.id, signal, { page, size: 50 });
          for (const item of result.content) {
            if (item.latestEvaluation) rows.push({
              projectId: project.id, projectName: project.name, milestone: item.stageName, evaluation: item.latestEvaluation,
            });
          }
          totalPages = result.totalPages;
          page += 1;
        }
        return rows;
      }));
      return results.flat().sort((a, b) => Date.parse(b.evaluation.createdAt) - Date.parse(a.evaluation.createdAt));
    };
  }, [projects, attempt]);
  const grades = useStudentResource(load);
  const rubricId = selected?.evaluation.rubricId;
  const loadRubric = useMemo(() => rubricId
    ? (signal: AbortSignal) => container.deliverables.getRubric.execute(rubricId, signal)
    : undefined, [rubricId]);
  const rubric = useStudentResource(loadRubric);

  if (selected) return (
    <RubricTable milestone={selected.milestone} rubric={rubric.data} evaluation={selected.evaluation}
      onBack={() => setSelected(undefined)}
      notice={rubric.loading ? 'Cargando criterios…' : !rubric.data ? 'No se pudo consultar el detalle de la rúbrica.' : undefined} />
  );

  const search = query.trim().toLocaleLowerCase('es-PE');
  const rows = (grades.data ?? []).filter((row) =>
    (projectId === 'all' || row.projectId === projectId)
    && (decision === 'all' || row.evaluation.decision === decision)
    && [row.milestone, row.projectName, row.evaluation.generalComment].some((value) =>
      value?.toLocaleLowerCase('es-PE').includes(search)));

  return (
    <div className="space-y-4">
      <div className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(10rem,1fr)_minmax(10rem,1fr)]">
        <SearchInput aria-label="Buscar calificaciones" placeholder="Buscar calificaciones…" value={query}
          onChange={(event) => setQuery(event.target.value)} onClear={() => setQuery('')} />
        <AdminSelectField label="Proyecto" value={projectId} onChange={setProjectId}
          options={[{ value: 'all', label: 'Todos los proyectos' }, ...projects.map((p) => ({ value: p.id, label: p.name }))]} />
        <AdminSelectField label="Resultado" value={decision} onChange={setDecision}
          options={[{ value: 'all', label: 'Todos los resultados' }, ...Object.entries(decisions).map(([value, label]) => ({ value, label }))]} />
      </div>
      {isLoading || grades.loading ? <p role="status">Cargando calificaciones…</p>
        : grades.failed ? <div className="space-y-2">
          <p role="alert">No se pudieron cargar las calificaciones.</p>
          <Button type="button" variant="outlined" onClick={() => setAttempt((value) => value + 1)}>Reintentar</Button>
        </div>
        : rows.length === 0 ? <p className="py-6 text-[var(--text-muted)]">
          {grades.data?.length ? 'No hay calificaciones que coincidan con los filtros.' : 'Aún no tienes entregables evaluados.'}
        </p>
        : rows.map((row) => {
          const { evaluation } = row;
          return (
            <Card key={evaluation.id} className="flex flex-wrap items-center justify-between gap-5 p-5">
              <div className="min-w-0 flex-1 basis-52 space-y-2">
                <p className="break-words text-sm text-[var(--text-muted)]">{row.projectName} · {gradeDate.format(new Date(evaluation.createdAt))}</p>
                <h3 className="break-words text-lg font-bold">{row.milestone}</h3>
                {evaluation.generalComment && <p className="whitespace-pre-wrap break-words text-sm text-[var(--text-secondary)]">{evaluation.generalComment}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="space-y-1">
                  <p className="text-xl font-bold tabular-nums">{evaluation.totalScore} / 20</p>
                  <Badge variant={evaluation.decision === 'APPROVED' ? 'success' : 'default'}>{decisions[evaluation.decision] ?? evaluation.decision}</Badge>
                </div>
                <Button type="button" variant="navy" size="sm" onClick={() => setSelected(row)}
                  className="mentor-raised-action mentor-raised-action--navy min-h-10 normal-case tracking-normal">
                  Ver rúbrica <ChevronRight size={15} aria-hidden="true" />
                </Button>
              </div>
            </Card>
          );
        })}
    </div>
  );
}

// ─── TAB 2: HISTORY ───
const historicalStatus: Record<string, string> = { COMPLETED: 'Finalizado', ARCHIVED: 'Archivado' };

function HistoryTab({ selectedProject, onSelectProject }: {
  selectedProject?: AdminProjectSummary;
  onSelectProject: (project: AdminProjectSummary) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const { projects, isLoading, error } = useMyProjects(true);
  const query = searchQuery.trim().toLocaleLowerCase('es-PE');
  const history = projects.filter((project) => Boolean(historicalStatus[project.status]));
  const visibleProjects = history.filter((project) => project.name.toLocaleLowerCase('es-PE').includes(query));

  if (selectedProject) return <HistoricalDeliverables project={selectedProject} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <h2 className="text-xl font-bold">Proyectos anteriores</h2>
        <SearchInput aria-label="Buscar proyectos anteriores" placeholder="Buscar por título…"
          value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)}
          onClear={() => setSearchQuery('')} containerClassName="w-full sm:w-72" />
      </div>
      {isLoading ? <p role="status">Cargando proyectos…</p>
        : error ? <p role="alert">No se pudieron consultar los proyectos anteriores.</p>
        : visibleProjects.length === 0 ? <p className="py-6 text-[var(--text-muted)]">
          {history.length ? 'No se encontraron proyectos con ese título.' : 'Aún no tienes proyectos finalizados o archivados.'}
        </p> : (
          <div className="grid gap-4 xl:grid-cols-2">
            {visibleProjects.map((project) => (
              <Card key={project.id} className="relative isolate flex min-h-60 flex-col justify-end gap-3 overflow-hidden bg-[var(--color-brand-500)] p-5 text-[var(--text-inverse)]">
                <ProjectCover project={project} className="absolute inset-0 -z-20 size-full rounded-none" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--color-brand-600)] via-[var(--color-brand-600)]/90 to-[var(--color-brand-600)]/25" />
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={project.status === 'COMPLETED' ? 'success' : 'default'}>{historicalStatus[project.status]}</Badge>
                  {project.endDate && <span className="text-sm">{project.endDate.slice(0, 4)}</span>}
                </div>
                <h3 className="break-words text-xl font-bold">{project.name}</h3>
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" variant="navy" size="sm" onClick={() => onSelectProject(project)}
                    className="mentor-raised-action mentor-raised-action--blue min-h-10 gap-1.5 px-3 text-xs normal-case tracking-normal">
                    <FileCheck size={15} aria-hidden="true" /> Ver entregables
                  </Button>
                  <Link to={`/projects/${project.id}`} aria-label={`Ver proyecto ${project.name}`} title="Ver proyecto"
                    className="inline-flex size-10 items-center justify-center rounded-full bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)]">
                    <ExternalLink size={15} aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
    </div>
  );
}

// El historial muestra los resultados y archivos del proyecto en modo de consulta.
function HistoricalDeliverables({ project }: { project: AdminProjectSummary }) {
  const [page, setPage] = useState(0);
  const [downloading, setDownloading] = useState<string>();
  const [error, setError] = useState('');
  const load = useMemo(() => (signal: AbortSignal) =>
    container.deliverables.list.execute(project.id, signal, { page, size: 10 }), [project.id, page]);
  const result = useStudentResource(load);

  async function download(item: ProjectDeliverable) {
    if (!item.documentId || downloading) return;
    setDownloading(item.id);
    setError('');
    try {
      const blob = await container.deliverables.downloadDocument.execute(project.id, item.id, item.documentId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = item.fileName?.replace(/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}-/i, '') || 'entregable';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError('No se pudo descargar el entregable.');
    } finally {
      setDownloading(undefined);
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="break-words text-xl font-bold">Entregables de {project.name}</h2>
      {error && <p role="alert">{error}</p>}
      {result.loading ? <p role="status">Cargando entregables…</p>
        : result.failed ? <p role="alert">No se pudieron consultar los entregables.</p>
        : !result.data?.content.length ? <p>No hay entregables registrados.</p>
        : <ul className="divide-y divide-[var(--border-subtle)]">
          {result.data.content.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <h3 className="break-words font-semibold">{item.stageName}</h3>
                <p className="break-all text-sm text-[var(--text-muted)]">{item.fileName || 'Sin archivo'}</p>
                {item.latestEvaluation && <p className="text-sm">Puntaje {item.latestEvaluation.totalScore} / 20</p>}
              </div>
              {item.documentId && <Button type="button" variant="navy" size="sm" disabled={Boolean(downloading)}
                onClick={() => void download(item)} className="normal-case tracking-normal">
                <Download size={15} aria-hidden="true" /> {downloading === item.id ? 'Descargando…' : 'Descargar'}
              </Button>}
            </li>
          ))}
        </ul>}
      {(page > 0 || (result.data?.totalPages ?? 0) > 1) && <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outlined" size="sm" disabled={page === 0 || result.loading} onClick={() => setPage(page - 1)}>Anterior</Button>
        <span className="text-sm">Página {page + 1}</span>
        <Button type="button" variant="outlined" size="sm" disabled={result.loading || page + 1 >= (result.data?.totalPages ?? 0)}
          onClick={() => setPage(page + 1)}>Siguiente</Button>
      </div>}
    </section>
  );
}

// ─── TAB 3: CERTIFICATES ───
const certificateDate = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const certificateImages: Record<string, string> = {
  technology: '/certificates/technology.jpg',
  agrotech: '/certificates/agrotech.jpg',
  design: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=800&fit=crop',
};

function CertificatesTab() {
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('all');
  const [verification, setVerification] = useState('all');
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [selectedCert, setSelectedCert] = useState<CertificateView | null>(null);

  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const load = useMemo(() => {
    const controller = (signal: AbortSignal) => container.certificates.list.execute(signal);
    return controller;
  }, [attempt]);
  const certificates = useStudentResource(load);
  const certs = certificates.data ?? [];

  async function download(cert?: CertificateView) {
    if (downloadingAll || downloadingId) return;
    setError('');
    setDownloadingAll(!cert);
    setDownloadingId(cert?.id ?? null);
    try {
      const file = cert ? await container.certificates.download.execute(cert.id) : await container.certificates.downloadAll.execute();
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = cert ? `${cert.code}.pdf` : 'certificados.zip';
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError('No se pudo descargar el certificado. Intenta nuevamente.');
    } finally {
      setDownloadingAll(false);
      setDownloadingId(null);
    }
  }

  if (selectedCert) {
    return (
      <CertificatePreview 
        cert={selectedCert}
        onClose={() => { setSelectedCert(null); setError(''); }}
        onDownload={() => void download(selectedCert)}
        downloading={Boolean(downloadingId || downloadingAll)}
        error={error}
      />
    );
  }

  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es-PE');
  const search = normalize(query.trim());
  const years = [...new Set(certs.map((cert) => cert.issuedOn.slice(0, 4)))].sort().reverse();
  const visible = certs.filter((cert) =>
    (year === 'all' || cert.issuedOn.startsWith(year))
    && (verification === 'all' || cert.verified === (verification === 'verified'))
    && [cert.title, cert.code].some((value) => normalize(value).includes(search)));
  const actionStyle = 'mentor-raised-action mentor-raised-action--navy min-h-10 rounded-[var(--radius-md)]! px-3 text-sm normal-case tracking-normal';

  return (
    <section aria-label="Certificados" className="@container space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-subtle)] p-4">
        <h2 className="text-xl font-bold">Certificados</h2>
        <Button type="button" variant="navy" size="sm" onClick={() => void download()} disabled={downloadingAll || Boolean(downloadingId) || !certs.length} className={actionStyle}>
          <Download size={16} aria-hidden="true" /> {downloadingAll ? 'Procesando…' : 'Descargar todo'}
        </Button>
      </Card>
      <div className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(9rem,auto)_minmax(9rem,auto)]">
        <SearchInput aria-label="Buscar certificados" placeholder="Buscar por título o código…" containerClassName="sm:col-span-2 xl:col-span-1"
          value={query} onChange={(event) => setQuery(event.target.value)} onClear={() => setQuery('')} />
        <AdminSelectField label="Año" value={year} onChange={setYear}
          options={[{ value: 'all', label: 'Todos los años' }, ...years.map((value) => ({ value, label: value }))]} />
        <AdminSelectField label="Estado" value={verification} onChange={setVerification}
          options={[{ value: 'all', label: 'Todos los estados' }, { value: 'verified', label: 'Verificado' }, { value: 'unverified', label: 'Sin verificar' }]} />
      </div>
      {error && <p role="alert">{error}</p>}
      {certificates.loading ? <p role="status">Cargando certificados…</p>
        : certificates.failed ? <div className="space-y-2">
          <p role="alert">No se pudieron consultar los certificados.</p>
          <Button type="button" variant="outlined" onClick={() => setAttempt((value) => value + 1)}>Reintentar</Button>
        </div>
        : visible.length ? visible.map((cert) => (
        <Card key={cert.id} className="relative grid gap-3 border border-[var(--border-subtle)] bg-[var(--surface-base)] p-3 @min-[27rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @min-[39rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] @min-[39rem]:items-center">
          <div className="relative aspect-[2.3] overflow-hidden rounded-[var(--radius-md)] bg-[var(--surface-subtle)] @min-[27rem]:self-center">
            <img src={certificateImages[cert.imageKey ?? ''] ?? '/admin-call-cover.jpg'} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </div>
          <div className="min-w-0 space-y-2 px-1 py-2 @min-[27rem]:border-l @min-[27rem]:border-[var(--border-subtle)] @min-[27rem]:pl-3">
            <h3 className="break-words text-lg font-bold leading-tight">
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedCert(cert)}
                className="h-auto justify-start rounded-[var(--radius-sm)] p-0 text-left text-lg leading-tight text-[var(--text-primary)] normal-case tracking-normal hover:bg-transparent after:absolute after:inset-0">
                {cert.title}
              </Button>
            </h3>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-2"><Calendar size={16} aria-hidden="true" /> {certificateDate.format(new Date(cert.issuedOn))}</span>
              <span className="inline-flex items-center gap-2"><FileText size={16} aria-hidden="true" /> {cert.code}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-1 pt-2 @min-[27rem]:col-span-2 @min-[39rem]:col-span-1 @min-[39rem]:flex-col @min-[39rem]:items-start @min-[39rem]:border-l @min-[39rem]:border-t-0 @min-[39rem]:pl-3 @min-[39rem]:pt-0">
            <Badge variant={cert.verified ? 'success' : 'default'} className="gap-1.5 normal-case tracking-normal">
              {cert.verified && <CheckCircle2 size={14} aria-hidden="true" />}
              {cert.verified ? 'Verificado' : 'Sin verificar'}
            </Badge>
            <Button type="button" variant="navy" size="sm" onClick={() => void download(cert)}
              disabled={downloadingAll || Boolean(downloadingId)} className={`relative z-10 ${actionStyle}`} aria-label={`Descargar ${cert.title}`}>
              <Download size={16} aria-hidden="true" /> {downloadingId === cert.id ? 'Procesando…' : 'Descargar'}
            </Button>
          </div>
        </Card>
      )) : (
        <p role="status" className="py-6 text-[var(--text-muted)]">{certs.length ? 'No hay certificados que coincidan con los filtros.' : 'Aún no tienes certificados registrados.'}</p>
      )}
    </section>
  );
}
