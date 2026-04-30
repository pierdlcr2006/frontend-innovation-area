import { useState } from 'react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Calendar } from 'lucide-react';

import { MOCK_CRONOGRAMA, MOCK_MY_TEAM_PROJECTS } from '../../../lib/mockData';
import { GridGanttChart } from '../../../components/ui/GridGanttChart';



export function CronogramaPage() {

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const selectedProject = MOCK_MY_TEAM_PROJECTS.find(p => p.id === selectedProjectId);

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
          <div className="flex items-center gap-3 bg-slate-50/50 px-4 py-2 rounded-full border border-slate-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <p className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.15em] flex items-center gap-2">
              <Calendar size={12} className="text-emerald-500" />
              Selecciona un cronograma para ver con más detalle
            </p>
          </div>
        }
      >
        <div className="cron-content grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-4">
          {MOCK_MY_TEAM_PROJECTS.map((project) => (
            <button 
              key={project.id}
              onClick={() => handleSelectProject(project.id)}
              className="group relative h-[340px] rounded-[2.5rem] overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-none"
            >
              {/* Full Image Background */}
              <div className="absolute inset-0">
                <img 
                  src={project.image} 
                  alt={project.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                />
                <div className="absolute inset-0 bg-black/50 group-hover:bg-black/40 transition-colors duration-500" />
              </div>

              {/* Centered Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <span className="text-[11px] font-black tracking-[0.4em] text-[var(--text-inverse)] uppercase mb-4 drop-shadow-lg opacity-80">
                  {project.area}
                </span>
                <h3 className="text-3xl font-black text-white leading-tight drop-shadow-2xl">
                  {project.title}
                </h3>
              </div>
            </button>
          ))}
        </div>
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
      fullWidth
      className="h-[calc(100vh-4rem)] overflow-hidden"
    >
      <div className="flex-1 min-h-0 p-6 lg:p-8 pt-0">
        <GridGanttChart phases={MOCK_CRONOGRAMA} projectId={selectedProjectId} />
      </div>
    </PageWrapper>
  );
}
