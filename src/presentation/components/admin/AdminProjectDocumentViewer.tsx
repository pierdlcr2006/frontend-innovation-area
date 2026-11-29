import { readProjectWorkbook } from './readProjectWorkbook';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@presentation/components/ui/Select';
import { useEffect, useState } from 'react';
import { Download, ExternalLink } from 'lucide-react';
import { ApiClientError } from '@shared/errors';
import type { ProjectDocument } from '@domain';
import { container } from '@infrastructure/di/container';
import { Button } from '@presentation/components/ui/Button';
import { Loading } from '@presentation/components/ui/Spinner';
import { renderDocxPreview } from '@presentation/components/teacher/renderDocxPreview';
import { resolveDocumentType } from './AdminDocumentIcon';

function isMissingAttachment(error: unknown) {
  return error instanceof ApiClientError && (
    error.code === 'PROJECT_MESSAGE_STORAGE_ERROR' || error.status === 404 || error.status === 410
  );
}

type Sheet = { name: string; rows: string[][]; truncated: boolean };
type Preview = { kind: 'pdf' | 'image' | 'docx' | 'text'; source: string } | { kind: 'xlsx'; sheets: Sheet[] };

export function safeDocumentLink(fileUrl: string) {
  if (!fileUrl || fileUrl === '#') return undefined;
  try {
    const url = new URL(fileUrl, window.location.href);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

// Viewer for the active project file. The surrounding explorer owns its selection.
export function AdminProjectDocumentViewer({ document, loadFile }: {
  document: Pick<ProjectDocument, 'fileName' | 'contentType'> & { fileUrl?: string };
  loadFile?: (signal?: AbortSignal) => Promise<Blob>;
}) {
  const [preview, setPreview] = useState<Preview>();
  const [sheetIndex, setSheetIndex] = useState('0');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unavailable, setUnavailable] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const url = safeDocumentLink(document.fileUrl ?? '');
  const format = resolveDocumentType(document.fileName, document.contentType);
  const image = ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(format);
  const previewable = image || format === 'pdf' || ['docx', 'xlsx', 'csv', 'txt'].includes(format);

  useEffect(() => {
    if ((!url && !loadFile) || !previewable) return;
    const request = new AbortController();
    let objectUrl: string | undefined;
    setLoading(true);
    setError('');
    setUnavailable(false);
    setPreview(undefined);
    void (loadFile ? loadFile(request.signal) : container.projects.downloadDocument.execute(url!, request.signal)).then(async (blob) => {
      if (request.signal.aborted) return;
      if (format === 'xlsx') {
        const workbook = await readProjectWorkbook(blob);
        if (request.signal.aborted) return;
        const sheets = workbook.worksheets.map((sheet) => ({
          name: sheet.name,
          truncated: sheet.rowCount > 50 || sheet.columnCount > 12,
          rows: Array.from({ length: Math.min(sheet.rowCount, 50) }, (_, row) =>
            Array.from({ length: Math.min(sheet.columnCount, 12) }, (_, column) => sheet.getCell(row + 1, column + 1).text)),
        }));
        setPreview({ kind: 'xlsx', sheets });
      } else if (format === 'csv' || format === 'txt') {
        const source = await blob.slice(0, 64 * 1024).text();
        if (!request.signal.aborted) setPreview({ kind: 'text', source });
      } else if (format === 'docx') {
        const source = await renderDocxPreview(blob);
        if (!request.signal.aborted) setPreview({ kind: 'docx', source });
      } else {
        if (!image && await blob.slice(0, 5).text() !== '%PDF-') {
          if (!request.signal.aborted) setError('El archivo no es un PDF válido. Puedes descargar el original.');
          return;
        }
        if (request.signal.aborted) return;
        objectUrl = URL.createObjectURL(image ? blob : new Blob([blob], { type: 'application/pdf' }));
        setPreview({ kind: image ? 'image' : 'pdf', source: objectUrl });
      }
    }).catch((cause: unknown) => {
      if (request.signal.aborted) return;
      const missing = Boolean(loadFile) && isMissingAttachment(cause);
      setUnavailable(missing);
      setError(missing
        ? 'El archivo original ya no está disponible en el servidor. Pide a quien lo envió que vuelva a adjuntarlo.'
        : 'No se pudo cargar la vista previa. Puedes intentar descargar el archivo.');
    }).finally(() => { if (!request.signal.aborted) setLoading(false); });
    return () => {
      request.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url, loadFile, format, image, previewable]);

  async function download() {
    if ((!url && !loadFile) || downloading || unavailable) return;
    setDownloading(true);
    try {
      const blob = await (loadFile ? loadFile() : container.projects.downloadDocument.execute(url!));
      const objectUrl = URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = objectUrl;
      link.download = document.fileName;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (cause: unknown) {
      const missing = Boolean(loadFile) && isMissingAttachment(cause);
      setUnavailable(missing);
      setError(missing
        ? 'El archivo original ya no está disponible en el servidor. Pide a quien lo envió que vuelva a adjuntarlo.'
        : 'No se pudo descargar el archivo. Intenta de nuevo.');
    } finally {
      setDownloading(false);
    }
  }

  const canOpenPreview = preview?.kind === 'pdf' || preview?.kind === 'image';
  const sheet = preview?.kind === 'xlsx' ? preview.sheets[Number(sheetIndex)] : undefined;

  return (
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-default)] px-4 py-3">
        <h2 className="min-w-0 break-all font-bold">{document.fileName}</h2>
        {!unavailable && <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="navy" className="mentor-raised-action mentor-raised-action--slate normal-case tracking-normal"
            disabled={(!url && !loadFile) || downloading} onClick={() => void download()}><Download size={15} aria-hidden="true" /> Descargar</Button>
          {(!loadFile || canOpenPreview) && <Button type="button" size="sm" variant="navy" className="mentor-raised-action mentor-raised-action--navy normal-case tracking-normal"
            disabled={(!url && !loadFile) || loading} onClick={() => {
              if (preview?.kind === 'pdf' || preview?.kind === 'image') window.open(preview.source, '_blank', 'noopener,noreferrer');
              else void download();
            }}><ExternalLink size={15} aria-hidden="true" /> Abrir</Button>}
        </div>}
      </div>
      {error && <p role="alert" className="rounded-[var(--radius-md)] bg-[var(--surface-subtle)] px-4 py-5 text-sm text-[var(--text-secondary)]">{error}</p>}
      {(!error || preview || loading) && <div className="grid min-h-56 place-items-center bg-[var(--surface-subtle)]">
        {loading ? <Loading message="Cargando vista previa…" />
          : preview?.kind === 'image' ? <img src={preview.source} alt={document.fileName} className="max-h-[70vh] max-w-full object-contain" />
          : preview?.kind === 'docx' ? <iframe title={`Vista previa de ${document.fileName}`} sandbox="" srcDoc={preview.source} className="h-[70vh] min-h-80 w-full" />
          : preview?.kind === 'pdf' ? <iframe title={`Vista previa de ${document.fileName}`} src={preview.source} className="h-[70vh] min-h-80 w-full" />
          : preview?.kind === 'text' ? <pre className="max-h-[65vh] w-full overflow-auto whitespace-pre-wrap break-words p-4 text-sm">{preview.source}</pre>
          : preview?.kind === 'xlsx' ? (
            <div className="w-full min-w-0 space-y-3 p-4">
              {preview.sheets.length > 1 && (
                <Select value={sheetIndex} onValueChange={setSheetIndex}>
                  <SelectTrigger aria-label="Hoja de Excel"><SelectValue /></SelectTrigger>
                  <SelectContent>{preview.sheets.map(({ name }, index) => <SelectItem key={name} value={String(index)}>{name}</SelectItem>)}</SelectContent>
                </Select>
              )}
              {sheet?.rows.length ? (
                <div className="max-h-[55vh] overflow-auto">
                  <table className="w-full border-collapse text-left text-sm" aria-label={sheet.name}>
                    <tbody>{sheet.rows.map((row, index) => <tr key={index}>
                      {row.map((cell, column) => <td key={column} className="min-w-24 border border-[var(--border-default)] px-2 py-1">{cell}</td>)}
                    </tr>)}</tbody>
                  </table>
                </div>
              ) : <p className="text-sm">Esta hoja está vacía.</p>}
              {sheet?.truncated && <p className="text-xs text-[var(--text-muted)]">Vista previa de hasta 50 filas y 12 columnas. Descarga el archivo para ver el resto.</p>}
            </div>
          ) : !error && <p className="p-4 text-sm">{url || loadFile ? 'Vista previa no disponible para este formato. Puedes abrir o descargar el original.' : 'Archivo no disponible.'}</p>}
      </div>}
    </div>
  );
}
