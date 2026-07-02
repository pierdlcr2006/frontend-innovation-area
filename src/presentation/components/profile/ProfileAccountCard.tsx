import { useState } from 'react';
import { Mail, ShieldCheck, Copy, Check } from 'lucide-react';
import { copyToClipboard } from '@shared/utils';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

interface ProfileAccountCardProps {
  institutionalEmail: string;
  isActive: boolean;
}

/** Resumen de cuenta institucional (solo lectura) para la columna lateral. */
export function ProfileAccountCard({ institutionalEmail, isActive }: ProfileAccountCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (await copyToClipboard(institutionalEmail)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Card className="flex h-full flex-col gap-6 border border-[var(--border-subtle)] p-6 md:p-8">
      <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
        <ShieldCheck size={20} className="text-[var(--color-brand-500)]" />
        <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] md:text-base">
          Cuenta
        </h3>
      </div>

      <div className="flex flex-1 flex-col gap-5">
        <div className="space-y-1.5">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">Correo institucional</p>
          <button
            type="button"
            onClick={handleCopy}
            className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-subtle)] px-4 py-3 text-left transition-colors hover:bg-[var(--surface-base)] cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Mail size={16} className="shrink-0 text-[var(--text-muted)]" />
              <span className="truncate text-sm font-bold text-[var(--text-primary)]">{institutionalEmail}</span>
            </span>
            {copied ? (
              <Check size={16} className="shrink-0 text-[var(--color-success)]" />
            ) : (
              <Copy size={16} className="shrink-0 text-[var(--text-muted)]" />
            )}
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">Estado de cuenta</p>
          <Badge variant={isActive ? 'success' : 'danger'} size="sm">
            {isActive ? 'Activa' : 'Deshabilitada'}
          </Badge>
        </div>
      </div>

      <p className="rounded-[var(--radius-md)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        Tu correo institucional y los datos académicos los gestiona tu institución y no se pueden editar aquí.
      </p>
    </Card>
  );
}
