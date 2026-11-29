import { useId, useState } from 'react';
import { Button } from '@presentation/components/ui/Button';
import { useProjectDocuments } from '@presentation/hooks/projects/useProjectDocuments';

function safeDocumentLink(fileUrl: string) {
  if (!fileUrl || fileUrl === '#') return undefined;
  try {
    const url = new URL(fileUrl, window.location.href);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function ProjectDocumentList({ projectId }: { projectId: string }) {
  const { documents, isLoading, error } = useProjectDocuments(projectId);
  const standalone = documents.filter((document) => !document.feedbackId);
  if (isLoading) return <p role="status">Cargando documentos…</p>;
  if (error) return <p role="alert">No se pudieron consultar los documentos del proyecto.</p>;
  if (!standalone.length) return <p>Aún no hay documentos registrados.</p>;

  return (
    <ul className="divide-y divide-[var(--border-default)]">
      {standalone.map((document) => {
        const href = safeDocumentLink(document.fileUrl);
        const name = document.name || document.fileName;
        return (
          <li key={document.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
            <span className="min-w-0 break-all">{name}</span>
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Abrir ${name}`} className="font-semibold underline">
                Abrir archivo
              </a>
            ) : <span className="text-[var(--text-secondary)]">Archivo no disponible</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function ProjectSharedDocuments({ projectId }: { projectId: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <section className="space-y-3">
      <Button type="button" variant="navy" size="sm"
        className="mentor-raised-action mentor-raised-action--navy normal-case tracking-normal"
        aria-expanded={open} aria-controls={id}
        onClick={() => setOpen((value) => !value)}>
        {open ? 'Ocultar documentos' : 'Ver documentos del proyecto'}
      </Button>
      <div id={id} hidden={!open}>
        {open && <ProjectDocumentList projectId={projectId} />}
      </div>
    </section>
  );
}
