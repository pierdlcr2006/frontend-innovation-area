import { AdminDocumentIcon, resolveDocumentType } from '@presentation/components/admin/AdminDocumentIcon';
import { AdminProjectDocumentViewer } from '@presentation/components/admin/AdminProjectDocumentViewer';
import { Modal, ModalContent, ModalDescription, ModalTitle } from '@presentation/components/ui/Modal';
import { useEffect, useRef, useState } from 'react';
import { Download, Eye, FolderOpen, LayoutGrid, List, Plus, Trash2 } from 'lucide-react';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import type { AdminProjectSummary, ProjectDocument } from '@domain';
import { AdminEmptyState } from '@presentation/components/admin/AdminEmptyState';
import { ProjectCover } from '@presentation/components/admin/ProjectCover';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { Button } from '@presentation/components/ui/Button';
import { Card } from '@presentation/components/ui/Card';
import { ConfirmationModal } from '@presentation/components/ui/ConfirmationModal';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { OptionImageCard } from '@presentation/components/ui/OptionImageCard';
import { SearchInput } from '@presentation/components/ui/SearchInput';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import { useMyProjects } from '@presentation/hooks/projects/useMyProjects';
import { useProjectDocuments } from '@presentation/hooks/projects/useProjectDocuments';

const documentDate = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium' });

export function TeamFilesPage() {
  const { projects, isLoading } = useMyProjects();
  const [selectedId, setSelectedId] = useState<string>();
  const selected = projects.find(({ id }) => id === selectedId) ?? projects[0];

  return (
    <PageWrapper breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Archivos del equipo', active: true }]}
      className="min-h-full max-w-none bg-[var(--surface-base)]">
      {isLoading ? <Skeleton className="h-40 w-full" /> : !selected ? (
        <AdminEmptyState icon={<FolderOpen size={24} />} title="Aún no tienes proyectos"
          description="Los archivos del equipo aparecen aquí cuando formas parte de un proyecto." />
      ) : (
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_15rem] xl:grid-cols-[minmax(0,1fr)_18rem]">
          <aside className="space-y-3 md:order-2 md:border-l md:border-[var(--border-default)] md:pl-5">
            <h2 className="font-bold">Archivos de proyectos</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1">
              {projects.map((project) => (
                <OptionImageCard key={project.id} title={project.name} isActive={project.id === selected.id}
                  activeIndicatorColor="var(--color-warning)" onClick={() => setSelectedId(project.id)}
                  className="[&_h3]:whitespace-normal [&_h3]:break-words [&_h3]:line-clamp-2"
                  cover={<ProjectCover project={project} className="absolute inset-0 h-full w-full rounded-none" />} />
              ))}
            </div>
          </aside>
          <ProjectFiles key={selected.id} project={selected} />
        </div>
      )}
    </PageWrapper>
  );
}

function ProjectFiles({ project }: { project: AdminProjectSummary }) {
  const user = useAuthStore((state) => state.session?.user);
  const docs = useProjectDocuments(project.id);
  const [isOwner, setIsOwner] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState<ProjectDocument | null>(null);
  const [target, setTarget] = useState<ProjectDocument | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const canManage = Boolean(user?.permissions.includes('PROJECT_DOCUMENT_MANAGE') &&
    !user.roles.includes('TEACHER') && (isOwner || user.permissions.includes('PROJECT_APPROVE')));
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    container.projects.getById.execute(project.id, controller.signal)
      .then(({ members }) => {
        if (!controller.signal.aborted) {
          setIsOwner(members.some((member) => member.userId === userId && member.active && member.role === 'OWNER'));
        }
      })
      .catch(() => { if (!controller.signal.aborted) setIsOwner(false); });
    return () => controller.abort();
  }, [project.id, userId]);

  const upload = async (file: File) => {
    setFeedback(null);
    try {
      await docs.uploadDocument(file, 'DOCUMENT');
      setFeedback({ type: 'success', message: 'Archivo subido.' });
    } catch { /* El hook conserva el detalle del error del servidor. */ }
  };

  const download = async (document: ProjectDocument) => {
    setFeedback(null);
    try {
      const blob = await container.projects.downloadDocument.execute(document.fileUrl);
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = document.fileName;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setFeedback({ type: 'error', message: 'No se pudo descargar el archivo.' });
    }
  };

  const remove = async () => {
    if (!target) return;
    setFeedback(null);
    try {
      await docs.deleteDocument(target.id);
      setFeedback({ type: 'success', message: 'Archivo eliminado.' });
    } catch { /* El hook conserva el detalle del error del servidor. */ }
    finally { setTarget(null); }
  };

  const term = search.trim().toLocaleLowerCase('es');
  const files = docs.documents.filter(({ fileName }) => fileName.toLocaleLowerCase('es').includes(term));

  return (
    <section className="min-w-0 space-y-4 md:order-1">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold">Explorador de archivos</h1>
          <p className="break-words text-sm text-[var(--text-muted)]">{project.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant={view === 'grid' ? 'outlined' : 'ghost'} size="sm" aria-label="Vista de cuadrícula" aria-pressed={view === 'grid'}
            className="size-10 !p-0" onClick={() => setView('grid')}><LayoutGrid size={17} /></Button>
          <Button variant={view === 'list' ? 'outlined' : 'ghost'} size="sm" aria-label="Vista de lista" aria-pressed={view === 'list'}
            className="size-10 !p-0" onClick={() => setView('list')}><List size={17} /></Button>
          {canManage && <>
            <input ref={input} type="file" hidden accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx,.csv,.txt,.pptx,.webp,.zip" onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = '';
              if (file) void upload(file);
            }} />
            <Button variant="navy" size="sm" disabled={docs.isLoading || docs.isMutating} onClick={() => input.current?.click()}
              className="mentor-raised-action mentor-raised-action--navy normal-case">
              <Plus size={17} /> {docs.isMutating && !target ? 'Subiendo…' : 'Subir'}
            </Button>
          </>}
        </div>
      </header>
      {feedback && <FeedbackAlert {...feedback} onDismiss={() => setFeedback(null)} />}
      {docs.error && <FeedbackAlert type="error" message={docs.error} onDismiss={docs.clearError} />}
      <SearchInput aria-label="Buscar archivos" placeholder="Buscar por nombre…" value={search}
        onChange={(event) => setSearch(event.target.value)} onClear={() => setSearch('')} />
      {docs.isLoading ? <Skeleton className="h-36 w-full" /> : !files.length ? (
        <AdminEmptyState icon={<FolderOpen size={24} />} title={term ? 'No se encontraron archivos' : 'Aún no hay archivos'}
          description={term ? 'Prueba con otro nombre.' : 'Los documentos guardados en este proyecto aparecerán aquí.'} />
      ) : (
        <div className={view === 'grid' ? 'grid gap-3 sm:grid-cols-2' : 'grid gap-2'}>
          {files.map((document) => (
            <Card key={document.id} className="flex min-w-0 flex-wrap items-center gap-3 border border-[var(--border-default)] p-3">
              <AdminDocumentIcon documentType={resolveDocumentType(document.fileName, document.contentType)} className="mb-1 size-11" />
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-semibold">{document.fileName}</p>
                <p className="text-xs text-[var(--text-muted)]">{Number.isFinite(Date.parse(document.uploadedAt)) ? documentDate.format(new Date(document.uploadedAt)) : ''}</p>
              </div>
              <Button variant="ghost" size="sm" className="size-9 !p-0" aria-label={`Ver ${document.fileName}`} onClick={() => setPreview(document)}><Eye size={17} /></Button>
              <Button variant="ghost" size="sm" className="size-9 !p-0" aria-label={`Descargar ${document.fileName}`} onClick={() => void download(document)}><Download size={17} /></Button>
              {canManage && <Button variant="ghost" size="sm" className="size-9 !p-0 text-[var(--color-danger)]" disabled={docs.isMutating}
                aria-label={`Eliminar ${document.fileName}`} onClick={() => setTarget(document)}><Trash2 size={17} /></Button>}
            </Card>
          ))}
        </div>
      )}
      <Modal open={Boolean(preview)} onOpenChange={(open) => { if (!open) setPreview(null); }}>
        <ModalContent className="gap-2 p-3 sm:p-5">
          <ModalTitle className="pr-10 text-lg font-bold">Vista previa</ModalTitle>
          <ModalDescription className="sr-only">Visor de archivos del proyecto</ModalDescription>
          <div className="min-h-0 overflow-y-auto">
            {preview && <AdminProjectDocumentViewer key={preview.id} document={preview} />}
          </div>
        </ModalContent>
      </Modal>
      <ConfirmationModal open={Boolean(target)} title="Eliminar archivo" description={`¿Deseas eliminar «${target?.fileName ?? ''}» del proyecto?`}
        confirmLabel="Eliminar" isConfirming={docs.isMutating} onOpenChange={(open) => { if (!open) setTarget(null); }} onConfirm={remove} />
    </section>
  );
}
