import { readProjectWorkbook } from './readProjectWorkbook';
import { useEffect, useRef, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { renderDocxPreview } from '@presentation/components/teacher/renderDocxPreview';
import { AdminDocumentIcon } from './AdminDocumentIcon';

type Content =
  | { kind: 'image'; url: string }
  | { kind: 'docx'; blocks: string[] }
  | { kind: 'xlsx'; rows: string[][] };

async function renderThumbnail(blob: Blob, format: string): Promise<Content | undefined> {
  if (format === 'pdf') {
    const [{ getDocument, GlobalWorkerOptions }, { default: workerUrl }] = await Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]);
    GlobalWorkerOptions.workerSrc = workerUrl;
    const task = getDocument({ data: await blob.arrayBuffer(), enableXfa: false });
    try {
      const pdf = await task.promise;
      const page = await pdf.getPage(1);
      const original = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: 380 / Math.max(original.width, original.height) });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, viewport }).promise;
      return { kind: 'image', url: canvas.toDataURL() };
    } finally {
      await task.destroy();
    }
  }
  if (format === 'docx') {
    const html = await renderDocxPreview(blob);
    const markup = new DOMParser().parseFromString(html, 'text/html');
    const blocks = Array.from(markup.querySelectorAll('section.docx :is(h1, h2, h3, p)'))
      .map((node) => node.textContent?.trim() ?? '').filter(Boolean).slice(0, 8);
    return blocks.length ? { kind: 'docx', blocks } : undefined;
  }
  if (format === 'xlsx') {
    const workbook = await readProjectWorkbook(blob);
    const sheet = workbook.worksheets[0];
    if (!sheet) return;
    const rows = Array.from({ length: Math.min(9, sheet.rowCount) }, (_, row) =>
      Array.from({ length: Math.min(5, sheet.columnCount) }, (_, column) => sheet.getCell(row + 1, column + 1).text),
    );
    return rows.length ? { kind: 'xlsx', rows } : undefined;
  }
}

export function AdminDocumentThumbnail({ format, url }: { format: string; url?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [content, setContent] = useState<Content>();
  const photo = ['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(format) ? url : undefined;
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!url || !element || (!photo && !['pdf', 'docx', 'xlsx'].includes(format))) return;
    let objectUrl: string | undefined;
    const request = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void container.projects.downloadDocument.execute(url, request.signal)
        .then((blob): Promise<Content | undefined> | Content | undefined => {
          if (request.signal.aborted) return;
          if (!photo) return renderThumbnail(blob, format);
          objectUrl = URL.createObjectURL(blob);
          return { kind: 'image', url: objectUrl };
        })
        .then((result) => { if (!request.signal.aborted) setContent(result); })
        .catch(() => { /* The format icon is the fallback for unavailable thumbnails. */ });
    });
    observer.observe(element);
    return () => { observer.disconnect(); request.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [format, photo, url]);

  const image = !photoFailed && content?.kind === 'image' ? content.url : undefined;
  return (
    <span ref={ref} aria-hidden="true"
      className="grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-[var(--radius-sm)] bg-[var(--surface-subtle)]">
      {image ? <img src={image} alt="" loading="lazy" onError={() => setPhotoFailed(true)}
        className={photo ? 'size-full object-cover' : 'h-full max-w-full object-contain'} />
        : content?.kind === 'docx' ? (
          <span className="block h-full w-4/5 self-start overflow-hidden bg-[var(--surface-base)] p-2 text-[8px] leading-tight shadow-[var(--shadow-xs)]">
            {content.blocks.map((block, index) => <span key={index} className="mb-1 block first:font-bold">{block}</span>)}
          </span>
        ) : content?.kind === 'xlsx' ? (
          <span className="block w-[94%] overflow-hidden bg-[var(--surface-base)] text-[7px]">
            {content.rows.map((row, index) => (
              <span className="grid first:bg-[var(--color-success-bg)] first:font-bold" style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }} key={index}>
                {row.map((cell, column) => <span key={column} className="truncate border border-[var(--border-subtle)] px-0.5 py-0.5">{cell}</span>)}
              </span>
            ))}
          </span>
        ) : <AdminDocumentIcon documentType={format} />}
    </span>
  );
}
