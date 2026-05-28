import { useMemo, useState } from 'react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Calendar } from 'lucide-react';

import { GridGanttChart } from '../../../components/ui/GridGanttChart';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { MOCK_CRONOGRAMA, MOCK_MY_TEAM_PROJECTS } from '../../../lib/mockData';



export function CronogramaPage() {

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const projectOptions = MOCK_MY_TEAM_PROJECTS;
  const phases = useMemo(() => selectedProjectId ? MOCK_CRONOGRAMA : [], [selectedProjectId]);

  const selectedProject = projectOptions.find(p => p.id === selectedProjectId);

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
  };

  const handleBack = () => {
    setSelectedProjectId(null);
  };

  // View 1: Selection Grid
  if (!selectedProjectId) {
    return (
      <PageWrapper 
        breadcrumbs={[{ label: 'Cronogramas', active: true }]}
        className="pb-20"
        action={
          <div className="flex items-center gap-3 bg-[var(--surface-subtle)] px-4 py-2 rounded-full border border-[var(--border-subtle)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)] animate-pulse" />
            <p className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.15em] flex items-center gap-2">
              <Calendar size={12} className="text-[var(--color-success)]" />
              Selecciona un cronograma para ver con más detalle
            </p>
          </div>
        }
      >
        {projectOptions.length === 0 && <CronogramaState message="No hay cronogramas disponibles." />}
        {projectOptions.length > 0 && (
          <div className="cron-content grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-4">
          {projectOptions.map((project) => (
            <Button
              type="button"
              variant="ghost"
              key={project.id}
              onClick={() => handleSelectProject(project.id)}
              className="group relative h-[340px] w-full rounded-[2.5rem] overflow-hidden shadow-[var(--shadow-elevated)] hover:shadow-[var(--shadow-modal)] transition-all duration-500 hover:-translate-y-2 border-none p-0 normal-case tracking-normal"
            >
              {/* Full Image Background */}
              <div className="absolute inset-0">
                <img 
                  src={project.image} 
                  alt={project.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                />
                <div className="absolute inset-0 bg-[var(--surface-overlay)] group-hover:opacity-80 transition-opacity duration-500" />
              </div>

              {/* Centered Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <span className="text-[11px] font-black tracking-[0.4em] text-[var(--text-inverse)] uppercase mb-4 drop-shadow-lg opacity-80">
                  {project.area}
                </span>
                <h3 className="text-3xl font-black text-[var(--text-inverse)] leading-tight drop-shadow-2xl">
                  {project.title}
                </h3>
              </div>
            </Button>
          ))}
        </div>
        )}
      </PageWrapper>
    );
  }

  // View 2: Gantt Chart
  const breadcrumbs = [
    { label: 'Cronogramas', onClick: handleBack },
    { label: selectedProject?.title || 'Detalle', active: true }
  ];

  return (
    <PageWrapper 
      breadcrumbs={breadcrumbs}
      className="h-full w-full overflow-hidden"
    >
      <div className="flex-1 min-h-0 p-6 lg:p-8 pt-0">
        {phases.length === 0 && <CronogramaState message="Este proyecto no tiene etapas registradas." />}
        {phases.length > 0 && <GridGanttChart phases={phases} projectId={selectedProjectId} />}
      </div>
    </PageWrapper>
  );
}

function CronogramaState({ message }: { message: string }) {
  return (
    <Card className="min-h-[320px] flex items-center justify-center border-[var(--border-subtle)]">
      <p className="text-sm font-bold text-[var(--text-muted)]">{message}</p>
    </Card>
  );
}
