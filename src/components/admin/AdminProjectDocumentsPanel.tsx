import { useMemo, useRef, useState } from 'react';
import { Download, FolderOpen, Trash2, UploadCloud } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { AdminEmptyState } from './AdminEmptyState';
import { AdminDocumentIcon, resolveDocumentType } from './AdminDocumentIcon';
import { AdminProjectSelectorPanel } from './AdminProjectSelectorPanel';
import { cn } from '../../lib/utils';
import type { AdminProjectSummary, ProjectDocument } from '../../features/admin/types';

type AdminProjectDocumentsPanelProps = {
  projects: AdminProjectSummary[];
  selectedProject: AdminProjectSummary | null;
  documents: ProjectDocument[];
  projectSearch: string;
  isLoadingProjects: boolean;
  isLoadingDocuments: boolean;
  isMutating: boolean;
  isCompact?: boolean;
  onProjectSearchChange: (value: string) => void;
  onSelectProject: (project: AdminProjectSummary) => void;
  onUploadDocument: (file: File, documentType: string) => Promise<ProjectDocument | null>;
  onDeleteDocument: (documentId: string) => Promise<void>;
};

const formatSize = (size: number) => {
  if (!Number.isFinite(size) || size <= 0) return 'Tamano no disponible';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
  return `${(size / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
};

const formatDate = (value: string) => new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
}).format(new Date(value));

export function AdminProjectDocumentsPanel({
  projects,
  selectedProject,
  documents,
  projectSearch,
  isLoadingProjects,
  isLoadingDocuments,
  isMutating,
  isCompact = false,
  onProjectSearchChange,
  onSelectProject,
  onUploadDocument,
  onDeleteDocument,
}: AdminProjectDocumentsPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [documentToDelete, setDocumentToDelete] = useState<ProjectDocument | null>(null);

  const stats = useMemo(() => ({
    totalSize: documents.reduce((total, document) => total + (document.size || 0), 0),
    types: new Set(documents.map((document) => document.documentType || document.fileType || 'file')).size,
  }), [documents]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await onUploadDocument(file, 'DOCUMENT');
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!selectedProject || isMutating) return;

    const file = event.dataTransfer.files?.[0];
    if (!file) return;

    await onUploadDocument(file, 'DOCUMENT');
  };

  const uploadAction = (
    <>
      <input ref={fileInputRef} type="file" className="hidden" onChange={(event) => void handleFileChange(event)} />
      <Button
        type="button"
        variant="navy"
        size="sm"
        disabled={!selectedProject || isMutating}
        onClick={() => fileInputRef.current?.click()}
        data-tour="admin.documents.upload"
        className="h-11 w-full px-[var(--space-4)] sm:w-auto"
      >
        <UploadCloud size={16} aria-hidden="true" />
        Subir documento
      </Button>
    </>
  );

  return (
    <section className="grid min-h-[620px] gap-[var(--space-4)] lg:h-[calc(100vh-188px)] lg:grid-cols-[minmax(0,1fr)_360px] lg:overflow-hidden">
      <Card className="order-2 flex min-h-[520px] flex-col overflow-hidden border border-[var(--border-default)] bg-[var(--surface-base)] p-0 lg:order-1 lg:min-h-0">
        <div className="flex shrink-0 flex-col gap-[var(--space-3)] border-b border-[var(--border-subtle)] p-[var(--space-4)] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
              Biblioteca documental
            </p>
            <h2 className="mt-1 text-[length:var(--text-xl)] font-black text-[var(--text-primary)]">
              {selectedProject ? selectedProject.name : 'Selecciona un proyecto'}
            </h2>
            {selectedProject && (
              <p className="mt-1 text-[length:var(--text-sm)] text-[var(--text-muted)]">
                {documents.length} documentos · {formatSize(stats.totalSize)} · {stats.types} tipos
              </p>
            )}
          </div>
          {uploadAction}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-[var(--space-4)] custom-scrollbar" data-tour="admin.documents.list">
          {!selectedProject ? (
            <AdminEmptyState
              icon={<FolderOpen size={30} aria-hidden="true" />}
              title="Ningun proyecto seleccionado"
              description="El panel de documentos permanece vacio hasta que elijas un proyecto en la barra lateral derecha."
              minHeightClassName="min-h-full"
            />
          ) : isLoadingDocuments ? (
            <DocumentSkeletonGrid />
          ) : documents.length === 0 ? (
            <AdminEmptyState
              icon={<UploadCloud size={30} aria-hidden="true" />}
              title="Sin documentos registrados"
              description="Arrastra un documento aqui o dale a Subir documento para registrar el primer archivo del proyecto."
              action={(
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => void handleDrop(event)}
                  className="mt-[var(--space-2)] flex min-h-[104px] w-full max-w-[520px] cursor-pointer flex-col items-center justify-center rounded-[var(--radius-xl)] border border-dashed border-[var(--border-default)] bg-[var(--surface-subtle)] px-[var(--space-5)] py-[var(--space-4)] text-center transition-colors hover:border-[var(--border-accent)] hover:bg-[var(--color-brand-50)] focus:outline-none focus:ring-2 focus:ring-[var(--border-accent)]/30"
                >
                  <p className="text-[length:var(--text-sm)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
                    Arrastra un documento
                  </p>
                  <p className="mt-1 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                    O usa el boton Subir documento del encabezado
                  </p>
                </div>
              )}
              minHeightClassName="min-h-full"
            />
          ) : (
            <div className="grid grid-cols-1 gap-[var(--space-3)] xl:grid-cols-2">
              {documents.map((document) => (
                <DocumentCard
                  key={document.id}
                  document={document}
                  isCompact={isCompact}
                  isMutating={isMutating}
                  onAskDelete={() => setDocumentToDelete(document)}
                />
              ))}
            </div>
          )}
        </div>
      </Card>

      <AdminProjectSelectorPanel
        projects={projects}
        selectedProject={selectedProject}
        searchValue={projectSearch}
        isLoading={isLoadingProjects}
        searchAriaLabel="Buscar proyecto para documentos"
        emptyDescription="Ajusta la busqueda para encontrar proyectos con documentos."
        className="order-1 max-h-[460px] lg:order-2 lg:max-h-none"
        onSearchChange={onProjectSearchChange}
        onSelectProject={onSelectProject}
        tourId="admin.documents.panel"
        itemTourId="admin.documents.project-select"
      />

      <ConfirmationModal
        open={documentToDelete !== null}
        title="Eliminar documento"
        description={`Se quitara la metadata de "${documentToDelete?.fileName ?? 'este documento'}" del proyecto seleccionado.`}
        confirmLabel="Eliminar"
        isConfirming={isMutating}
        onOpenChange={(open) => !open && setDocumentToDelete(null)}
        onConfirm={async () => {
          if (!documentToDelete) return;
          await onDeleteDocument(documentToDelete.id);
          setDocumentToDelete(null);
        }}
      />
    </section>
  );
}

function DocumentCard({ document, isCompact, isMutating, onAskDelete }: {
  document: ProjectDocument;
  isCompact: boolean;
  isMutating: boolean;
  onAskDelete: () => void;
}) {
  const visualDocumentType = resolveDocumentType(document.fileName, document.contentType);

  return (
    <article className="group flex min-h-[128px] gap-[var(--space-3)] rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--border-default)] hover:shadow-[var(--shadow-card)]">
      <AdminDocumentIcon documentType={visualDocumentType} />
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 text-[length:var(--text-sm)] font-black text-[var(--text-primary)]">
          {document.fileName}
        </h3>
        <p className="mt-1 text-[length:var(--text-xs)] font-semibold uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
          {visualDocumentType} · {formatSize(document.size)}
        </p>
        <p className="mt-2 text-[length:var(--text-xs)] text-[var(--text-muted)]">
          Subido {formatDate(document.uploadedAt)}
        </p>
        <div className="mt-[var(--space-3)] flex flex-wrap gap-[var(--space-2)]">
          <Button
            type="button"
            variant="outlined"
            size="sm"
            disabled={document.fileUrl === '#'}
            onClick={() => window.open(document.fileUrl, '_blank', 'noopener,noreferrer')}
            className={cn('h-10 px-[var(--space-3)]', isCompact && 'min-h-11')}
          >
            <Download size={14} aria-hidden="true" />
            Abrir
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isMutating}
            onClick={onAskDelete}
            className={cn('h-10 px-[var(--space-3)] text-[var(--color-danger)]', isCompact && 'min-h-11')}
          >
            <Trash2 size={14} aria-hidden="true" />
            Eliminar
          </Button>
        </div>
      </div>
    </article>
  );
}

function DocumentSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-[var(--space-3)] xl:grid-cols-2">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex gap-[var(--space-3)] rounded-[var(--radius-xl)] border border-[var(--border-subtle)] p-[var(--space-4)]">
          <Skeleton variant="rectangular" className="h-14 w-14 rounded-[var(--radius-lg)]" />
          <div className="flex-1 space-y-[var(--space-2)]">
            <Skeleton variant="text" className="h-4 w-4/5" />
            <Skeleton variant="text" className="h-3 w-1/2" />
            <Skeleton variant="text" className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
