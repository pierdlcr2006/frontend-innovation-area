import { AdminDocumentThumbnail } from './AdminDocumentThumbnail';
import { useId, useRef, useState } from 'react';
import { FolderOpen, LayoutGrid, List, Search, PanelRightClose, PanelRightOpen, Trash2, UploadCloud } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Loading } from '../ui/Spinner';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { AdminEmptyState } from './AdminEmptyState';
import { AdminDocumentIcon, resolveDocumentType } from './AdminDocumentIcon';
import { AdminProjectSelectorPanel } from './AdminProjectSelectorPanel';
import { cn } from '@shared/utils';
import { Input } from '@presentation/components/ui/Input';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '@presentation/components/ui/Modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@presentation/components/ui/Select";
import { AdminProjectDocumentViewer, safeDocumentLink } from './AdminProjectDocumentViewer';
import type { AdminProjectSummary, ProjectDocument } from '@domain';

type AdminProjectDocumentsPanelProps = {
  projects: AdminProjectSummary[];
  selectedProject: AdminProjectSummary | null;
  documents: ProjectDocument[];
  projectSearch: string;
  isLoadingProjects: boolean;
  isLoadingDocuments: boolean;
  isMutating: boolean;
  onProjectSearchChange: (value: string) => void;
  onSelectProject: (project: AdminProjectSummary) => void;
  onUploadDocument: (file: File, documentType: string) => Promise<ProjectDocument | null>;
  onDeleteDocument: (documentId: string) => Promise<void>;
};

const formatSize = (size: number) => {
  if (!Number.isFinite(size) || size <= 0) return 'Tamaño no disponible';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
  return `${(size / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
};

const formatDate = (value: string) => Number.isNaN(Date.parse(value)) ? 'Sin fecha' : new Intl.DateTimeFormat('es-PE', {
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
  onProjectSearchChange,
  onSelectProject,
  onUploadDocument,
  onDeleteDocument,
}: AdminProjectDocumentsPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [documentToDelete, setDocumentToDelete] = useState<ProjectDocument | null>(null);

  const libraryId = useId();
  const [libraryOpen, setLibraryOpen] = useState(true);
  const [projectPickerOpen, setProjectPickerOpen] = useState(false);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [fileType, setFileType] = useState('all');
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState<{ projectId: string; documentId: string }>();
  const formatOf = ({ fileName, contentType }: ProjectDocument) => resolveDocumentType(fileName, contentType);
  const formats = [...new Set(documents.map(formatOf))].sort();
  const activeType = formats.includes(fileType) ? fileType : 'all';
  const files = documents.filter((file) =>
    (activeType === 'all' || formatOf(file) === activeType)
    && file.fileName.toLocaleLowerCase('es').includes(query.trim().toLocaleLowerCase('es')),
  );
  const selectedFile = (selection?.projectId === selectedProject?.id
    ? documents.find(({ id }) => id === selection?.documentId)
    : undefined) ?? documents[0];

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
        className="mentor-raised-action mentor-raised-action--navy h-11 normal-case tracking-normal"
      >
        <UploadCloud size={16} aria-hidden="true" />
        Subir documento
      </Button>
    </>
  );

  return (
    <section className="space-y-4">
      <div className="grid items-center gap-3 border-b border-[var(--border-default)] pb-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <Button type="button" variant="navy" size="sm" data-tour="admin.documents.project-select"
          className="mentor-raised-action mentor-raised-action--slate h-11 min-w-0 justify-start normal-case tracking-normal"
          onClick={() => setProjectPickerOpen(true)}>
          <FolderOpen size={16} className="shrink-0" aria-hidden="true" />
          <span className="truncate">{selectedProject?.name ?? 'Seleccionar proyecto'}</span>
        </Button>
        <Input type="search" aria-label="Buscar archivos" placeholder="Buscar archivos…" value={query}
          icon={<Search size={16} aria-hidden="true" />} onChange={(event) => {
            setQuery(event.target.value);
            if (event.target.value) setLibraryOpen(true);
          }} />
        {uploadAction}
      </div>

      <div className={cn('grid items-start gap-4', libraryOpen ? 'lg:grid-cols-[minmax(0,1fr)_minmax(19rem,36%)]' : 'lg:grid-cols-[minmax(0,1fr)_auto]')}>
        <Card className="min-w-0 overflow-hidden border border-[var(--border-default)] p-0"
          onDragOver={(event) => { if (selectedProject) event.preventDefault(); }} onDrop={(event) => void handleDrop(event)}>
          {isLoadingDocuments ? <Loading message="Cargando documentos…" />
            : selectedFile ? <AdminProjectDocumentViewer key={selectedFile.id} document={selectedFile} />
            : <AdminEmptyState icon={<FolderOpen size={30} aria-hidden="true" />}
              title={selectedProject ? 'Sin documentos registrados' : 'Selecciona un proyecto'}
              description={selectedProject ? 'Arrastra un archivo o usa Subir documento para empezar.' : 'Elige un proyecto para consultar sus archivos.'} />}
        </Card>

        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          {!libraryOpen && (
            <Button type="button" variant="ghost" size="sm" aria-expanded={false} aria-controls={libraryId}
              aria-label="Mostrar documentos" title="Mostrar documentos" className="size-9 p-0"
              onClick={() => setLibraryOpen(true)}>
              <PanelRightOpen size={16} aria-hidden="true" />
            </Button>
          )}
        <aside id={libraryId} hidden={!libraryOpen} aria-label="Biblioteca de documentos" data-tour="admin.documents.list">
          <Card className="space-y-3 border border-[var(--border-default)] p-3">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold"><FolderOpen size={21} aria-hidden="true" /> Documentos</h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{documents.length} {documents.length === 1 ? 'archivo' : 'archivos'}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Select value={activeType} onValueChange={setFileType}>
                <SelectTrigger aria-label="Filtrar por tipo de archivo" className="w-auto min-w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  {formats.map((format) => <SelectItem value={format} key={format}>{format.toUpperCase()}</SelectItem>)}
                </SelectContent>
              </Select>
              <div className="flex gap-1" role="group" aria-label="Vista de documentos">
                <Button type="button" variant={layout === 'grid' ? 'navy' : 'ghost'} size="sm"
                  aria-label="Cuadrícula" aria-pressed={layout === 'grid'} className="size-9 p-0" onClick={() => setLayout('grid')}><LayoutGrid size={16} /></Button>
                <Button type="button" variant={layout === 'list' ? 'navy' : 'ghost'} size="sm"
                  aria-label="Lista" aria-pressed={layout === 'list'} className="size-9 p-0" onClick={() => setLayout('list')}><List size={16} /></Button>
                <Button type="button" variant="ghost" size="sm" aria-expanded={true} aria-controls={libraryId}
                  aria-label="Ocultar documentos" title="Ocultar documentos" className="size-9 p-0"
                  onClick={() => setLibraryOpen(false)}>
                  <PanelRightClose size={16} aria-hidden="true" />
                </Button>
              </div>
            </div>
            {!isLoadingDocuments && !files.length && <p className="text-sm text-[var(--text-secondary)]">No hay archivos para mostrar.</p>}
            <ul className={cn("grid max-h-[65vh] gap-2 overflow-y-auto", layout === 'grid' && "grid-cols-2")}>
              {!isLoadingDocuments && files.map((document) => {
                const format = formatOf(document);
                return (
                <li key={document.id} className={cn("flex min-w-0 gap-1", layout === 'grid' ? "relative flex-col" : "items-center")}>
                  <Button type="button" size="sm" variant="ghost" aria-pressed={selectedFile?.id === document.id}
                    className={cn('h-auto min-h-12 min-w-0 flex-1 justify-start rounded-[var(--radius-md)] border px-2 py-2 text-left normal-case tracking-normal',
                      layout === 'grid' && 'min-h-28 w-full flex-col items-start',
                      selectedFile?.id === document.id ? 'border-[var(--color-success)] ring-1 ring-inset ring-[var(--color-success)] bg-[var(--surface-base)]' : 'border-[var(--border-default)]')}
                    onClick={() => selectedProject && setSelection({ projectId: selectedProject.id, documentId: document.id })}>
                    {layout === 'grid' ? (
                      <AdminDocumentThumbnail key={document.fileUrl} format={format} url={safeDocumentLink(document.fileUrl)} />
                    ) : <AdminDocumentIcon documentType={format} />}
                    <span className="min-w-0 break-all">{document.fileName}
                      <span className="block font-normal text-[var(--text-secondary)]">{formatSize(document.size)} · {formatDate(document.uploadedAt)}</span>
                    </span>
                  </Button>
                  <Button type="button" variant="ghost" size="sm" disabled={isMutating} aria-label={`Eliminar ${document.fileName}`}
                    className={cn("size-9 shrink-0 bg-[var(--surface-base)] p-0 text-[var(--color-danger)]", layout === 'grid' && "absolute right-2 top-2")} onClick={() => setDocumentToDelete(document)}>
                    <Trash2 size={16} aria-hidden="true" />
                  </Button>
                </li>
                );
              })}
            </ul>
          </Card>
        </aside>
        </div>
      </div>

      <Modal open={projectPickerOpen} onOpenChange={setProjectPickerOpen}>
        <ModalContent className="max-w-xl">
          <ModalHeader>
            <ModalTitle>Seleccionar proyecto</ModalTitle>
            <ModalDescription>Elige el proyecto cuyos archivos quieres consultar.</ModalDescription>
          </ModalHeader>
          <AdminProjectSelectorPanel projects={projects} selectedProject={selectedProject}
            searchValue={projectSearch} isLoading={isLoadingProjects} searchAriaLabel="Buscar proyecto para documentos"
            emptyDescription="No se encontraron proyectos." listClassName="max-h-[42vh] overflow-y-auto"
            onSearchChange={onProjectSearchChange} onSelectProject={(project) => {
              setQuery('');
              setFileType('all');
              onSelectProject(project);
              setProjectPickerOpen(false);
              setLibraryOpen(true);
            }} tourId="admin.documents.panel" />
        </ModalContent>
      </Modal>

      <ConfirmationModal open={documentToDelete !== null} title="Eliminar documento"
        description={`Se eliminará «${documentToDelete?.fileName ?? 'este documento'}» del proyecto.`}
        confirmLabel="Eliminar" isConfirming={isMutating}
        onOpenChange={(open) => !open && setDocumentToDelete(null)}
        onConfirm={async () => {
          if (!documentToDelete) return;
          await onDeleteDocument(documentToDelete.id);
          setDocumentToDelete(null);
        }} />
    </section>
  );
}
