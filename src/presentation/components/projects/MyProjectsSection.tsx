import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Layers3 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import { ProjectStatusBadge } from '../admin/AdminStatusBadge';
import { useMyProjects } from '../../hooks/projects/useMyProjects';

const fmt = (value?: string | null) => {
  if (!value) return '—';
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
};

export function MyProjectsSection() {
  const { projects, isLoading } = useMyProjects();
  if (!isLoading && projects.length === 0) return null;

  return (
    <section aria-label="Proyectos asignados" className="mb-[var(--space-8)]" data-testid="my-projects">
      <h2 className="mb-[var(--space-3)] text-[length:var(--text-base)] font-bold text-[var(--text-primary)]">Proyectos asignados</h2>
      <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2 xl:grid-cols-3">
        {isLoading ? [0, 1].map((i) => <Skeleton key={i} className="h-36 w-full" />) : projects.map((project) => (
          <Link key={project.id} to={`/projects/${project.id}`} className="group block rounded-[var(--radius-lg)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent-500)]">
            <Card className="flex h-full flex-col gap-[var(--space-3)] border border-[var(--border-default)] p-[var(--space-4)] shadow-[var(--shadow-card)] transition-shadow group-hover:shadow-[var(--shadow-elevated)]">
              <div className="flex items-start justify-between gap-[var(--space-3)]">
                <h3 className="min-w-0 break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{project.name}</h3>
                <ProjectStatusBadge status={project.status} size="sm" />
              </div>
              <p className="inline-flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                <Layers3 size={13} aria-hidden="true" /> {[project.campusCode, project.careerCode].filter(Boolean).join(' · ') || 'Sin sede'}
              </p>
              <p className="inline-flex items-center gap-1.5 text-[length:var(--text-xs)] tabular-nums text-[var(--text-muted)]">
                <CalendarDays size={13} aria-hidden="true" /> {fmt(project.startDate)} – {fmt(project.endDate)}
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 text-[length:var(--text-sm)] font-bold text-[var(--color-brand-500)]">
                Ver seguimiento <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
