import { KeyRound, Radio, ShieldCheck } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

interface AdminSignalPanelProps {
  canCreate: boolean;
  canUpdate: boolean;
  canAssignRole: boolean;
  isLoading: boolean;
}

export function AdminSignalPanel({ canCreate, canUpdate, canAssignRole, isLoading }: AdminSignalPanelProps) {
  return (
    <Card className="border border-[var(--border-subtle)]">
      <div className="flex items-start justify-between gap-[var(--space-4)]">
        <div>
          <p className="text-[var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
            Señales admin
          </p>
          <h2 className="mt-[var(--space-2)] text-[var(--text-lg)] font-black text-[var(--text-primary)]">
            Operación de accesos
          </h2>
        </div>
        <div className="rounded-[var(--radius-md)] bg-[var(--color-info-bg)] p-[var(--space-3)] text-[var(--color-info)]">
          <Radio size={20} aria-hidden="true" />
        </div>
      </div>
      <div className="mt-[var(--space-5)] grid gap-[var(--space-3)]">
        <Signal icon={<ShieldCheck size={18} />} label="Edición de perfiles" enabled={canUpdate} />
        <Signal icon={<KeyRound size={18} />} label="Asignación de roles" enabled={canAssignRole} />
        <Signal icon={<Radio size={18} />} label="Creación institucional" enabled={canCreate} />
      </div>
      <div className="mt-[var(--space-5)] border-t border-[var(--border-subtle)] pt-[var(--space-4)]">
        <Badge variant={isLoading ? 'warning' : 'success'}>
          {isLoading ? 'Sincronizando' : 'API lista'}
        </Badge>
      </div>
    </Card>
  );
}

function Signal({ icon, label, enabled }: { icon: React.ReactNode; label: string; enabled: boolean }) {
  return (
    <div className="flex items-center justify-between gap-[var(--space-3)] rounded-[var(--radius-md)] bg-[var(--surface-subtle)] px-[var(--space-4)] py-[var(--space-3)]">
      <span className="flex min-w-0 items-center gap-[var(--space-3)] text-[var(--text-sm)] font-bold text-[var(--text-primary)]">
        <span className="text-[var(--text-muted)]">{icon}</span>
        <span className="truncate">{label}</span>
      </span>
      <Badge variant={enabled ? 'success' : 'neutral'} size="sm">
        {enabled ? 'ON' : 'OFF'}
      </Badge>
    </div>
  );
}
