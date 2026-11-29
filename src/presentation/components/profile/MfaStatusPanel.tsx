import { ShieldCheck, ShieldOff, RefreshCw } from 'lucide-react';
import type { MfaStatus } from '@domain';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';

interface MfaStatusPanelProps {
  status: MfaStatus | null;
  isLoading: boolean;
  onSetup: () => void;
  onRegenerate: () => void;
  onDisable: () => void;
}

/** Cuerpo de la card de seguridad: estado MFA y acciones según esté activo. */
export function MfaStatusPanel({ status, isLoading, onSetup, onRegenerate, onDisable }: MfaStatusPanelProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-11 w-full" />
      </div>
    );
  }

  const enabled = status?.enabled ?? false;

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-[var(--text-primary)]">Verificación en dos pasos (TOTP)</span>
          <Badge variant={enabled ? 'success' : 'neutral'} size="sm">
            {enabled ? 'Activo' : 'Inactivo'}
          </Badge>
          {status?.required && !enabled && (
            <Badge variant="warning" size="sm">Requerido por política</Badge>
          )}
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          {enabled
            ? 'Tu cuenta está protegida con un código temporal de tu app autenticadora.'
            : 'Añade una capa extra de seguridad solicitando un código al iniciar sesión.'}
        </p>
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
        {enabled ? (
          <>
            <Button type="button" variant="outlined" size="sm" onClick={onRegenerate} className="h-11 gap-2">
              <RefreshCw size={16} /> Regenerar códigos
            </Button>
            <Button type="button" variant="danger" size="sm" onClick={onDisable} className="h-11 gap-2">
              <ShieldOff size={16} /> Desactivar
            </Button>
          </>
        ) : (
          <Button type="button" variant="navy" size="sm" onClick={onSetup} className="h-11 gap-2">
            <ShieldCheck size={16} /> Activar MFA
          </Button>
        )}
      </div>
    </div>
  );
}
