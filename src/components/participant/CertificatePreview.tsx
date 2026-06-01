import { Download, CheckCircle2, QrCode } from 'lucide-react';
import { Card } from '../ui/Card.tsx';
import { Button } from '../ui/Button.tsx';
import { Badge } from '../ui/Badge.tsx';
import type { CertificateView } from '../../features/participant/types.ts';

// ─── COMPONENTE: PREVISUALIZACIÓN DE CERTIFICADO ───
interface CertificatePreviewProps {
  cert: CertificateView;
  userName: string;
  onClose: () => void;
  onDownload: (id: string) => void;
  downloadingId: string | null;
}

export function CertificatePreview({ cert, userName, onClose, onDownload, downloadingId }: CertificatePreviewProps) {
  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Button
          onClick={onClose}
          className="flex items-center justify-center text-[var(--text-inverse)] font-black uppercase text-[10px] tracking-[0.1em] rounded-[var(--radius-xl)] px-6 h-10 shadow-[var(--shadow-card)] w-fit"
          style={{ background: 'var(--color-button-bg)' }}
        >
          Volver a Certificados
        </Button>

        <Button
          onClick={() => onDownload(cert.id)}
          disabled={!!downloadingId}
          className="h-10 px-6 rounded-[var(--radius-xl)] bg-[var(--color-brand-500)] text-[var(--text-inverse)] font-black uppercase tracking-widest text-[10px] gap-2 w-fit sm:w-auto"
        >
          {downloadingId === cert.id ? (
            <span className="flex items-center gap-2">Descargando...</span>
          ) : (
            <span className="flex items-center gap-2">Descargar PDF <Download size={14} /></span>
          )}
        </Button>
      </div>

      {/* Certificate Preview Card */}
      <Card className="p-0 border-none shadow-[var(--shadow-elevated)] bg-[var(--surface-base)] overflow-hidden relative flex flex-col items-center justify-center text-center py-16 px-6 md:px-20 min-h-[600px] md:min-h-[700px] border-[16px] border-[var(--surface-subtle)]">
         {/* Decorative frame elements */}
         <div className="absolute top-0 left-0 w-32 h-32 border-t-8 border-l-8 border-[var(--color-accent-400)]/20 m-4 rounded-tl-3xl" />
         <div className="absolute bottom-0 right-0 w-32 h-32 border-b-8 border-r-8 border-[var(--color-warning)]/20 m-4 rounded-br-3xl" />
         <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-accent-500)]/5 rounded-full -mr-32 -mt-32 blur-3xl" />
         <div className="absolute bottom-0 left-0 w-64 h-64 bg-[var(--color-warning)]/5 rounded-full -ml-32 -mb-32 blur-3xl" />

         {/* Content Container */}
         <div className="relative z-10 flex flex-col items-center w-full max-w-4xl">
            <div className="flex flex-col items-center gap-2 mb-12">
              <div className="w-14 h-14 bg-[var(--color-brand-500)] rounded-2xl flex items-center justify-center text-[var(--text-inverse)] shadow-[var(--shadow-elevated)]">
                 <CheckCircle2 size={28} />
              </div>
              <Badge className="bg-[var(--color-brand-500)]/10 text-[var(--color-brand-500)] border-none font-black uppercase tracking-[0.2em] text-[8px]">Certificado Oficial CDI</Badge>
            </div>

            <h1 className="text-4xl md:text-7xl font-black text-[var(--text-primary)] mb-6 tracking-tight">CERTIFICADO</h1>
            <p className="text-[var(--text-muted)] font-bold uppercase tracking-[0.4em] text-xs mb-10">Este documento se otorga con honor a:</p>

            <h2 className="text-3xl md:text-5xl font-serif text-[var(--text-primary)] mb-10 italic border-b-2 border-[var(--border-subtle)] px-12 pb-4">
              {userName}
            </h2>

            <div className="max-w-2xl mx-auto mb-16">
               <p className="text-[var(--text-muted)] text-base leading-relaxed font-medium mb-6">
                  Por su destacada participación y compromiso en el Área de Innovación CDI, demostrando excelencia técnica y liderazgo estratégico en la ejecución del proyecto:
               </p>
               <div className="bg-[var(--surface-subtle)] p-6 rounded-2xl border border-[var(--border-subtle)]">
                 <p className="text-xl md:text-2xl font-black text-[var(--text-primary)] uppercase tracking-tight">
                    {cert.title}
                 </p>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 w-full gap-12 items-end">
               <div className="flex flex-col items-center gap-4">
                  <div className="w-40 h-px bg-[var(--border-default)]" />
                  <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest text-center leading-relaxed">
                    Dr. Ricardo Palma<br/>
                    <span className="text-[8px] opacity-60">Director Académico</span>
                  </span>
               </div>

               <div className="flex flex-col items-center order-first md:order-none">
                  <div className="p-4 bg-[var(--surface-base)] rounded-3xl shadow-[var(--shadow-elevated)] border border-[var(--border-subtle)] mb-3 group transition-transform hover:scale-105 duration-500">
                     <QrCode size={48} className="text-[var(--text-primary)]" />
                  </div>
                  <span className="text-[8px] font-black text-[var(--text-muted)] uppercase tracking-widest">VERIFICACIÓN: {cert.id}</span>
               </div>

               <div className="flex flex-col items-center gap-4">
                  <div className="w-40 h-px bg-[var(--border-default)]" />
                  <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest text-center leading-relaxed">
                    Ing. Sofía Valderrama<br/>
                    <span className="text-[8px] opacity-60">Coordinadora CDI</span>
                  </span>
               </div>
            </div>
         </div>
      </Card>
    </div>
  );
}
