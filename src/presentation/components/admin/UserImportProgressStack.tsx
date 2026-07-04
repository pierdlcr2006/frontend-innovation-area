import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2, X, XCircle } from 'lucide-react';
import { useUserImportTrackerStore } from '@infrastructure/store/useUserImportTrackerStore';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { UserImportBatchStatusBadge } from './AdminStatusBadge';
import type { UserImportBatchStatus } from '@domain';

const AUTO_DISMISS_MS = 8000;
const TERMINAL_STATUSES = new Set<UserImportBatchStatus>(['COMPLETED', 'COMPLETED_WITH_ERRORS', 'FAILED']);

/*
 * Criterio 1 (Revisión de Salud): el dropdown de notificaciones del Topbar es una
 * lista bajo demanda (click en la campana); esto es un indicador de progreso en
 * vivo que debe seguir visible mientras el usuario navega a otra pantalla. No hay
 * componente existente que cubra ambos casos, de ahí este stack dedicado.
 *
 * Se posiciona debajo de la franja donde aparece <FeedbackAlert> (fixed top-right,
 * z-[100]) para no solaparse con ella.
 */
export function UserImportProgressStack() {
  const imports = useUserImportTrackerStore((state) => state.imports);
  const dismiss = useUserImportTrackerStore((state) => state.dismiss);

  if (imports.length === 0) return null;

  return (
    <div className="pointer-events-none fixed right-[var(--space-4)] top-[calc(var(--space-6)+var(--space-16))] z-[80] flex w-[calc(100vw-var(--space-8))] flex-col gap-[var(--space-2)] sm:right-[var(--space-6)] sm:w-[240px]">
      {imports.map((item) => (
        <ImportToast
          key={item.batchId}
          batchId={item.batchId}
          fileName={item.fileName}
          status={item.batch.status}
          createdRows={item.batch.createdRows}
          failedRows={item.batch.failedRows}
          totalRows={item.batch.totalRows}
          onDismiss={() => dismiss(item.batchId)}
        />
      ))}
    </div>
  );
}

function ImportToast({
  batchId,
  fileName,
  status,
  createdRows,
  failedRows,
  totalRows,
  onDismiss,
}: {
  batchId: string;
  fileName: string;
  status: UserImportBatchStatus;
  createdRows: number;
  failedRows: number;
  totalRows: number;
  onDismiss: () => void;
}) {
  const navigate = useNavigate();
  const isTerminal = TERMINAL_STATUSES.has(status);

  useEffect(() => {
    // No autodescartar si hubo fallos: el admin necesita tiempo para notar y usar "Ver fallos".
    if (!isTerminal || failedRows > 0) return undefined;
    const timer = window.setTimeout(onDismiss, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTerminal, failedRows]);

  return (
    <Card className="pointer-events-auto space-y-[var(--space-2)] p-[var(--space-3)] shadow-[var(--shadow-elevated)]">
      <div className="flex items-start justify-between gap-[var(--space-2)]">
        <div className="flex min-w-0 items-center gap-[var(--space-1)]">
          {status === 'PROCESSING' && <Loader2 size={14} className="shrink-0 animate-spin text-[var(--color-brand-500)]" aria-hidden="true" />}
          {status === 'FAILED' && <XCircle size={14} className="shrink-0 text-[var(--color-danger)]" aria-hidden="true" />}
          {(status === 'COMPLETED' || status === 'COMPLETED_WITH_ERRORS') && <CheckCircle2 size={14} className="shrink-0 text-[var(--color-success)]" aria-hidden="true" />}
          <p className="truncate text-[11px] font-black text-[var(--text-primary)]" title={fileName}>{fileName}</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar notificación de importación"
          className="shrink-0 rounded-full p-0.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
        >
          <X size={12} aria-hidden="true" />
        </button>
      </div>

      {isTerminal ? (
        <ProgressBar value={100} height="xs" />
      ) : (
        <div className="h-0.5 w-full overflow-hidden rounded-[var(--progress-radius)] bg-[var(--progress-bg)]">
          <div className="h-full w-2/5 animate-pulse rounded-[var(--progress-radius)] bg-[var(--progress-fill)]" />
        </div>
      )}

      <div className="flex items-center justify-between gap-[var(--space-1)]">
        <UserImportBatchStatusBadge status={status} size="sm" />
        {isTerminal ? (
          <span className="text-[9px] font-bold text-[var(--text-muted)]">
            {createdRows} creados · {failedRows} fallidos
          </span>
        ) : (
          <span className="text-[9px] font-bold text-[var(--text-muted)]">{totalRows} filas</span>
        )}
      </div>

      {isTerminal && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/admin/users/import/${batchId}`)}
          className="h-7 w-full px-2 text-[10px] font-bold text-[var(--color-brand-500)] hover:bg-[var(--surface-subtle)]"
        >
          {failedRows > 0 ? `Ver ${failedRows} fallo${failedRows === 1 ? '' : 's'}` : 'Ver detalle'}
        </Button>
      )}
    </Card>
  );
}
