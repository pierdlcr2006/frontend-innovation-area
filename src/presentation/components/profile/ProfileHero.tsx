import { Camera } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

interface ProfileHeroProps {
  fullName: string;
  institutionalEmail: string;
  photoUrl?: string;
  initials: string;
  roleLabels: string[];
  isActive: boolean;
}

/** Cabecera del perfil: tarjeta clara con avatar, identidad y roles. */
export function ProfileHero({ fullName, institutionalEmail, photoUrl, initials, roleLabels, isActive }: ProfileHeroProps) {
  return (
    <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 shadow-[var(--shadow-card)] sm:p-8">
      <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
        <div className="relative shrink-0">
          <Avatar
            src={photoUrl || undefined}
            fallback={initials}
            size="lg"
            className="h-[104px] w-[104px] border-4 border-[var(--border-subtle)] text-2xl ring-2 ring-[var(--color-brand-500)]/30"
          />
          <span className="absolute bottom-1 right-1 flex size-7 items-center justify-center rounded-full bg-[var(--color-brand-500)] text-[var(--text-inverse)] shadow-md">
            <Camera size={14} />
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-center sm:gap-3">
            <h2 className="truncate text-2xl font-black text-[var(--text-primary)]">{fullName}</h2>
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--color-success)]">
              <span className="size-2 rounded-full bg-[var(--color-success)] shadow-[0_0_8px_var(--color-success)]" />
              {isActive ? 'Activo' : 'Inactivo'}
            </span>
          </div>

          <p className="truncate text-sm text-[var(--text-muted)]">{institutionalEmail}</p>

          <div className="flex flex-wrap justify-center gap-2 pt-1 sm:justify-start">
            {roleLabels.map((role) => (
              <Badge key={role} variant="info" appearance="feedback" size="sm">
                {role}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
