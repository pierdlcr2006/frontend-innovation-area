import { CheckCircle2, Download, MessageSquare, Clock, Upload, RefreshCcw } from 'lucide-react';
import { Card } from '../ui/Card.tsx';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { cn } from '@shared/utils';
import type { DeliverableDetail } from '@presentation/mocks/mockData';

interface DeliverableSidebarProps {
  deliverable: DeliverableDetail;
  onOpenUpload: () => void;
  onOpenReviewRequest: () => void;
}

export function DeliverableSidebar({ deliverable, onOpenUpload, onOpenReviewRequest }: DeliverableSidebarProps) {
  const isDelivered = deliverable.status === 'delivered';

  return (
    <div className="flex flex-col gap-6">
      {/* Submission Status Card */}
      <Card className="p-0 border-[var(--border-subtle)] shadow-sm overflow-hidden">
        <div className={cn(
          "px-6 py-4 flex items-center gap-3 font-bold transition-colors duration-500",
          isDelivered ? "bg-[var(--color-success-bg)] text-[var(--color-success)]" : "bg-[var(--color-warning-bg)] text-[var(--color-warning)]"
        )}>
          {isDelivered ? <CheckCircle2 size={20} /> : <Clock size={20} />}
          <span>{isDelivered ? 'Entregado' : 'Pendiente de entrega'}</span>
        </div>
        
        <div className="p-6 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-[var(--text-muted)] tracking-wider uppercase">FECHA</span>
            <span className="text-sm font-bold text-[var(--text-primary)]">
              {deliverable.submission?.date || 'Sin entregar'}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold text-[var(--text-muted)] tracking-wider uppercase">ARCHIVO</span>
            {deliverable.submission ? (
              <div className="flex items-center gap-3 text-[var(--color-brand-600)] hover:text-[var(--color-brand-700)] cursor-pointer transition-colors group">
                <Download size={18} className="group-hover:-translate-y-0.5 transition-transform" />
                <span className="text-sm font-bold underline underline-offset-4 decoration-2">
                  {deliverable.submission.fileName}
                </span>
              </div>
            ) : (
              <span className="text-sm text-[var(--text-muted)] italic">No hay archivos</span>
            )}
          </div>

          <div className="flex flex-col gap-3 pt-4 border-t border-[var(--border-subtle)]">
            {isDelivered ? (
              <Button 
                variant="outlined"
                onClick={onOpenUpload}
                className="w-full py-3 px-4 h-12 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all active:scale-95"
              >
                <RefreshCcw size={14} />
                Reemplazar entrega
              </Button>
            ) : (
              <Button 
                variant="navy"
                onClick={onOpenUpload}
                className="w-full rounded-2xl flex items-center justify-center gap-3 text-sm font-black hover:-translate-y-0.5 transition-all active:scale-95 border-none h-14"
              >
                <Upload size={18} strokeWidth={3} />
                SUBIR ARCHIVO
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-1 pt-4 border-t border-[var(--border-subtle)]">
            <span className="text-[10px] font-bold text-[var(--text-muted)] tracking-wider uppercase">RETROALIMENTACIÓN</span>
            <p className="text-xs text-[var(--text-muted)] italic">
              {deliverable.submission?.feedback || 'No hay comentarios'}
            </p>
          </div>
        </div>
      </Card>

      {/* Advisor Card */}
      <Card className="p-6 border-[var(--border-subtle)] shadow-sm flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Avatar src={deliverable.advisor.avatar} fallback={deliverable.advisor.name[0]} size="md" />
          <div className="flex flex-col">
            <h4 className="text-sm font-bold text-[var(--text-primary)] leading-tight">{deliverable.advisor.name}</h4>
            <span className="text-xs text-[var(--text-muted)] font-medium">{deliverable.advisor.role}</span>
          </div>
        </div>
        
        <Button 
          variant="primary"
          onClick={onOpenReviewRequest}
          className="w-full rounded-2xl flex items-center justify-center gap-3 text-sm font-black hover:-translate-y-0.5 transition-all active:scale-95 h-14"
        >
          <MessageSquare size={18} strokeWidth={3} />
          SOLICITAR REVISIÓN
        </Button>
      </Card>
    </div>
  );
}

