import { ArrowLeft, Download } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import type { CertificateView } from '@domain';

interface CertificatePreviewProps {
  cert: CertificateView;
  onClose: () => void;
  onDownload: () => void;
  downloading: boolean;
  error: string;
}

const dateLabel = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export function CertificatePreview({ cert, onClose, onDownload, downloading, error }: CertificatePreviewProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose} className="normal-case tracking-normal">
          <ArrowLeft size={16} aria-hidden="true" /> Certificados
        </Button>
        <Button type="button" variant="navy" size="sm" onClick={onDownload} disabled={downloading}
          className="mentor-raised-action mentor-raised-action--navy min-h-10 normal-case tracking-normal">
          <Download size={16} aria-hidden="true" /> {downloading ? 'Descargando…' : 'Descargar PDF'}
        </Button>
      </div>
      {error && <p role="alert">{error}</p>}
      <Card className="@container border-2 border-[var(--color-brand-500)] bg-[var(--surface-base)] p-2 shadow-[var(--shadow-card)] sm:p-4">
        <article className="relative grid grid-cols-[minmax(0,0.18fr)_minmax(0,1fr)] overflow-hidden border border-[var(--border-strong)] bg-[var(--surface-base)] @min-[36rem]:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
          <div aria-hidden="true" className="relative isolate overflow-hidden bg-[var(--color-brand-500)]">
            <div className="absolute inset-0 bg-[linear-gradient(145deg,var(--color-brand-800),var(--color-brand-500)_45%,var(--color-brand-600))]" />
            <div className="absolute inset-0 bg-[var(--color-brand-900)]/45 [clip-path:polygon(0_0,100%_12%,0_68%)]" />
            <div className="absolute inset-0 bg-[var(--color-brand-600)]/60 [clip-path:polygon(100%_8%,100%_85%,0_58%)]" />
            <div className="absolute inset-0 bg-[var(--color-brand-700)]/60 [clip-path:polygon(0_39%,100%_83%,70%_100%,0_100%)]" />
          </div>
          <div className="min-w-0 px-4 py-6 @min-[36rem]:px-8 @min-[36rem]:py-8">
            <div className="mb-5 flex items-start justify-between gap-3">
              <img src="/logo.png" alt="Centro de Innovación Tecsup" className="h-9 max-w-full object-contain @min-[36rem]:h-12" />
              <img src="/certificates/medallion.png" alt="" className="-mt-6 h-20 w-14 shrink-0 object-contain object-top @min-[36rem]:-mt-8 @min-[36rem]:h-24 @min-[36rem]:w-20" />
            </div>
            <p className="font-serif text-xl uppercase tracking-wide text-[var(--color-brand-500)] @min-[36rem]:text-2xl">Certificado</p>
            <p className="mt-4 text-sm text-[var(--text-secondary)]">Otorgado a</p>
            <h2 className="mt-1 break-words border-b border-[var(--border-strong)] pb-2 font-serif text-2xl font-medium italic text-[var(--color-brand-500)] @min-[36rem]:text-4xl">{cert.recipientName}</h2>
            <p className="mt-4 break-words text-base font-bold text-[var(--color-brand-500)] @min-[36rem]:text-lg">{cert.title}</p>
            {cert.description && <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--text-secondary)]">{cert.description}</p>}
            <dl className="mt-6 grid gap-3 text-sm text-[var(--text-secondary)] @min-[36rem]:grid-cols-2">
              <div className="border-t border-[var(--border-strong)] pt-2"><dt className="text-xs font-semibold">Fecha de emisión</dt><dd>{dateLabel.format(new Date(cert.issuedOn))}</dd></div>
              <div className="border-t border-[var(--border-strong)] pt-2"><dt className="text-xs font-semibold">Código</dt><dd className="break-words font-semibold">{cert.code}</dd></div>
            </dl>
          </div>
        </article>
      </Card>
    </div>
  );
}
