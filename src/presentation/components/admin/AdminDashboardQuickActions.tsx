import type { ReactNode } from 'react';
import { KeyRound, Sliders, UserCog } from 'lucide-react';
import { AdminFeatureCard } from './AdminFeatureCard';

type QuickAction = {
  label: string;
  title: string;
  description: string;
  icon: ReactNode;
  actionLabel: string;
  path: string;
};

const QUICK_ACTIONS: QuickAction[] = [
  {
    label: 'Directorio',
    title: 'Gestión de Usuarios',
    description: 'Directorio y roles institucionales para mantener altas, estados y permisos alineados.',
    icon: <UserCog size={18} aria-hidden="true" />,
    actionLabel: 'Abrir usuarios',
    path: '/admin/users',
  },
  {
    label: 'Seguridad',
    title: 'Matriz de Permisos',
    description: 'Audita privilegios por rol y controla qué capacidades quedan activas por perfil.',
    icon: <KeyRound size={18} aria-hidden="true" />,
    actionLabel: 'Revisar permisos',
    path: '/admin/access',
  },
  {
    label: 'Cuenta',
    title: 'Mi Configuración',
    description: 'Administra perfil personal, credenciales y preferencias visibles en la plataforma.',
    icon: <Sliders size={18} aria-hidden="true" />,
    actionLabel: 'Ver perfil',
    path: '/profile',
  },
];

export function AdminDashboardQuickActions({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-3">
      {QUICK_ACTIONS.map((action) => (
        <AdminFeatureCard
          key={action.path}
          label={action.label}
          title={action.title}
          description={action.description}
          icon={action.icon}
          actionLabel={action.actionLabel}
          onAction={() => onNavigate(action.path)}
        />
      ))}
    </div>
  );
}
