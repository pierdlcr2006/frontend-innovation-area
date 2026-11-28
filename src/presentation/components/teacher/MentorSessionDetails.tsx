import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { MentorSession } from '@domain';
import { container } from '@infrastructure/di/container';
import { Button } from '@presentation/components/ui/Button';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '@presentation/components/ui/Modal';
import { renderDocxPreview } from '@presentation/components/teacher/renderDocxPreview';
import { formatDate, formatMentorSessionTime } from '@presentation/components/teacher/teacherFormat';

type MinutesPreview = {
  file?: File;
  url?: string;
  html?: string;
  message?: string;
};

export function MentorSessionDetails({ session, projectName, onClose }: {
  session: MentorSession; projectName: string; onClose: () => void;
}) {
  const [preview, setPreview] = useState<MinutesPreview>();
  const { projectId, id, minutesDocumentId } = session;
  useEffect(() => {
    if (!minutesDocumentId) return;
    let active = true;
    let url: string | undefined;
    const load = async () => {
      const file = await container.mentors.downloadMinutes.execute(projectId, id);
      if (!active) return;
      if (/\.docx$/i.test(file.name)) {
        try {
          const html = await renderDocxPreview(file);
          if (active) setPreview({ file, html });
        } catch {
          if (active) setPreview({ file, message: 'No se pudo visualizar el DOCX. Puedes descargarlo para abrirlo en Word.' });
        }
        return;
      }
      const header = await file.slice(0, 5).text();
      if (!active) return;
      if (header === '%PDF-') {
        url = URL.createObjectURL(file.slice(0, file.size, 'application/pdf'));
        setPreview({ file, url });
        return;
      }
      setPreview({ file, message: 'Este formato no tiene vista previa. Puedes descargar el acta.' });
    };
    void load().catch(() => {
      if (active) setPreview({ message: 'No se pudo cargar el archivo del acta.' });
    });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [projectId, id, minutesDocumentId]);

  const download = (file: File) => {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const isDone = session.status === 'DONE';
  const fields = [
    ['Tema', session.agenda],
    ['Asistentes', session.attendeeNotes],
    ['Desarrollo de la sesión', session.minutesText],
    ['Acuerdos', session.agreements],
    ['Compromisos y responsables', session.commitments],
    ['Próximo seguimiento', session.followUpDate ? formatDate(session.followUpDate) : null],
  ];

  return (
    <Modal open onOpenChange={(open) => { if (!open) onClose(); }}>
      <ModalContent className="w-[calc(100%-2rem)] rounded-[var(--radius-lg)] lg:max-w-3xl">
        <ModalHeader className="shrink-0 pr-12 text-left">
          <ModalTitle>{isDone ? 'Acta de la sesión' : 'Detalle de la sesión'}</ModalTitle>
          <ModalDescription>{projectName} · {formatMentorSessionTime(session.startsAt)}</ModalDescription>
        </ModalHeader>
        <div className="min-h-0 space-y-4 overflow-y-auto text-sm">
          {isDone && !minutesDocumentId && (
            <p role="status" className="rounded-[var(--radius-md)] bg-[var(--surface-subtle)] p-3 text-[var(--text-secondary)]">
              No hay archivo de acta subido para esta sesión.
            </p>
          )}
          {minutesDocumentId && !preview && <p role="status">Cargando acta…</p>}
          {preview?.message && <p role="status">{preview.message}</p>}
          {preview?.html && <iframe title="Vista previa del acta" sandbox="" srcDoc={preview.html}
            className="block h-[55dvh] w-full rounded-[var(--radius-md)] border border-[var(--border-default)]" />}
          {preview?.url && <iframe title="Vista previa del acta" src={preview.url}
            className="block h-[55dvh] w-full rounded-[var(--radius-md)] border border-[var(--border-default)]" />}
          {!minutesDocumentId && (session.minutesText || !isDone) && (
            <article aria-label={isDone ? 'Acta registrada en el formulario' : undefined}
              className={isDone ? 'space-y-4 rounded-[var(--radius-md)] border border-[var(--border-default)] p-4 sm:p-8' : 'space-y-4'}>
              {isDone && <h3 className="text-lg font-semibold">Acta registrada en el formulario</h3>}
              {fields.map(([label, value]) => value && (
                <div key={label}>
                  <h4 className="font-semibold">{label}</h4>
                  <p className="whitespace-pre-wrap break-words leading-relaxed text-[var(--text-secondary)]">{value}</p>
                </div>
              ))}
            </article>
          )}
        </div>
        {preview?.file && (
          <div className="flex shrink-0 justify-end px-2 pb-3 pt-3">
            <Button variant="navy" size="sm" className="mentor-raised-action mentor-raised-action--blue min-h-11 normal-case tracking-normal"
              onClick={() => { if (preview.file) download(preview.file); }}>
              <Download size={16} aria-hidden="true" /> Descargar acta
            </Button>
          </div>
        )}
      </ModalContent>
    </Modal>
  );
}
