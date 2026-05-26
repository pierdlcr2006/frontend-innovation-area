import { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRightLeft, 
  MessageSquare, LayoutGrid, CheckCircle2, 
  Megaphone, Leaf, 
  Stethoscope, Microscope, ArrowRight,
  CloudSun
} from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { Badge } from '../../../components/ui/Badge.tsx';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { Button } from '../../../components/ui/Button.tsx';
import { ProgressBar } from '../../../components/ui/ProgressBar.tsx';
import { StaggerList } from '../../../components/animations/StaggerList.tsx';
import { InfiniteCarousel } from '../../../components/ui/InfiniteCarousel.tsx';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../../lib/gsapConfig.ts';
import { MOCK_PROJECTS_DETAIL } from '../../../lib/mockData.ts';

export function ParticipantDashboard() {
  const navigate = useNavigate();
  const projectCardRef = useRef<HTMLDivElement>(null);
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const dashboardProjects = useMemo(() => Object.values(MOCK_PROJECTS_DETAIL).map((project) => ({
    id: project.id,
    title: project.title,
    stage: project.milestones.find((milestone) => milestone.status === 'current')?.label ?? 'Proyecto activo',
    progress: project.progress,
    phase: project.subtitle.split('·')[0]?.trim() || 'Innovación',
    image: project.image,
    mentor: {
      name: project.deliverables[0]?.advisor.name ?? 'Asesor CDI',
      avatar: project.deliverables[0]?.advisor.avatar ?? '',
      online: true,
    },
  })), []);
  const activeProject = dashboardProjects[activeProjectIdx];

    const upcomingCalls = [
    { 
      id: 1, 
      title: 'Agrotech', 
      category: 'AGROTECNOLOGÍA', 
      status: 'CIERRA HOY', 
      variant: 'danger', 
      icon: Leaf,
      image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'
    },
    { 
      id: 2, 
      title: 'Renovables', 
      category: 'SOSTENIBILIDAD', 
      status: 'EN 2 DÍAS', 
      variant: 'warning', 
      icon: CloudSun,
      image: 'https://images.unsplash.com/photo-1509395176047-4a66953fd231'
    },
    { 
      id: 3, 
      title: 'EdTech Sur', 
      category: 'EDUCACIÓN', 
      status: '15 ABR', 
      variant: 'info', 
      icon: Megaphone,
      image: 'https://igniteonline.la/wp-content/uploads/2022/08/IGNITE-Tecnologia-educativa-1080x675.png'
    },
    { 
      id: 4, 
      title: 'MedTech', 
      category: 'SALUD & TECH', 
      status: '25 ABR', 
      variant: 'neutral', 
      icon: Stethoscope,
      image: 'https://peru.unir.net/wp-content/uploads/sites/2/2024/09/Tecnologia-medica-La-revolucion-digital-en-la-salud.jpg'
    },
    { 
      id: 5, 
      title: 'BioTech', 
      category: 'BIOTECNOLOGÍA', 
      status: 'FUTURA', 
      variant: 'neutral', 
      icon: Microscope,
      image: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69'
    },
    { 
      id: 6, 
      title: 'AI Frontier', 
      category: 'TECNOLOGÍA', 
      status: 'PRÓXIMAMENTE', 
      variant: 'neutral', 
      icon: Microscope,
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995'
    },
  ];



  const handleSwitchProject = () => {
    if (dashboardProjects.length <= 1) return;
    if (!projectCardRef.current) return;
    
    gsap.to(projectCardRef.current, {
      opacity: 0,
      y: 15,
      duration: 0.25,
      ease: 'power1.in',
      force3D: true,
      onComplete: () => setActiveProjectIdx((prev) => (prev + 1) % dashboardProjects.length)
    });
  };

  useEffect(() => {
    if (activeProjectIdx >= dashboardProjects.length) {
      setActiveProjectIdx(0);
    }
  }, [activeProjectIdx, dashboardProjects.length]);

  useGSAP(() => {
    if (!projectCardRef.current) return;
    
    gsap.fromTo(projectCardRef.current, 
      { opacity: 0, y: -15 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', force3D: true }
    );
  }, { dependencies: [activeProjectIdx], scope: projectCardRef });

  return (
    <PageWrapper>
        <div className="flex flex-col gap-10 pb-10">
          
          {/* 1. SECCIÓN: PROYECTO ACTIVO */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-[10px] tracking-widest uppercase ml-1">
              PROYECTO ACTIVO 
              <Button 
                variant="navy"
                onClick={handleSwitchProject}
                className="p-1.5 h-auto w-auto rounded-lg bg-[var(--text-primary)] hover:bg-[var(--text-primary)]/90 text-white transition-all active:scale-90 shadow-sm border-none flex items-center justify-center shrink-0"
                title="Cambiar proyecto"
              >
                <ArrowRightLeft size={14} />
              </Button>
            </div>

            <div 
              ref={projectCardRef} 
              style={{ opacity: 0, willChange: 'transform, opacity' }}
            >
              {!activeProject && <DashboardProjectState message="No hay proyectos activos asignados." />}
              {activeProject && (
                <Card 
                  onClick={() => navigate(`/projects/${activeProject.id}`)}
                  className="p-6 sm:p-8 relative overflow-hidden border-0 shadow-2xl shadow-slate-200/50 cursor-pointer group min-h-[300px] flex flex-col justify-between"
                >
                  {/* Fondo de imagen con overlay */}
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-[1.02]"
                    style={{ backgroundImage: `url(${activeProject.image})`, willChange: 'transform' }}
                  />
                  <div className="absolute inset-0 bg-black/60 group-hover:bg-black/50 transition-all duration-500" />
                  
                  <div className="relative z-10 flex flex-col gap-6">
                    {/* Title & Stage Inside */}
                    <div className="flex items-center gap-4 mb-2">
                      <h1 className="text-3xl font-extrabold text-white tracking-tight">{activeProject.title}</h1>
                      <Badge className="bg-white/20 text-white border-white/10 backdrop-blur-md font-bold">{activeProject.stage}</Badge>
                    </div>

                    {/* Status & Progress */}
                    <div className="flex flex-col gap-4">
                      <div className="flex justify-between items-end">
                        <span className="text-[10px] font-black text-white/80 uppercase tracking-[0.2em]">
                          Hitos completados
                        </span>
                        <span className="text-lg font-black text-white">{activeProject.progress}%</span>
                      </div>
                      <ProgressBar 
                        value={activeProject.progress} 
                        height="sm" 
                        className="[&>div>div]:bg-white rounded-full bg-white/20" 
                      />
                    </div>
                  </div>

                  {/* Mentor Row */}
                  <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-white/10 mt-6">
                    <div className="flex items-center gap-4">
                    <Avatar 
                      src={activeProject.mentor.avatar} 
                      fallback={activeProject.mentor.name.substring(0, 2).toUpperCase()}
                        className="w-12 h-12 ring-4 ring-white/10"
                      />
                      <div className="flex flex-col">
                        <span className="font-bold text-white">{activeProject.mentor.name}</span>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${activeProject.mentor.online ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                          <span className="text-xs text-white/60 font-medium">En línea <span className="mx-1">·</span> Mentor</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge variant="neutral" className="bg-white/10 text-white border-white/10 backdrop-blur-md font-bold">{activeProject.phase}</Badge>
                    </div>
                  </div>
                </Card>
              )}
              </div>
            </div>
          {/* 2. SECCIÓN: PRÓXIMAS CONVOCATORIAS (INFINITE CAROUSEL) */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[var(--text-primary)] text-white rounded-lg shadow-lg shrink-0">
                  <LayoutGrid size={20} />
                </div>
                <h2 className="text-sm sm:text-lg font-bold text-[var(--text-primary)] uppercase tracking-widest">Próximas Convocatorias</h2>
              </div>
            </div>

            <div className="relative">
              <InfiniteCarousel speed={50} gap={20}>
                {upcomingCalls.map((call) => (
                  <div key={call.id} className="w-[220px] sm:w-[280px] group cursor-pointer py-2">
                    <Card 
                      className="p-0 overflow-hidden border-0 relative h-[300px] sm:h-[350px] shadow-xl group-hover:shadow-2xl transition-all duration-500 group"
                    >
                      {/* Imagen de fondo */}
                      <div 
                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                        style={{
                          backgroundImage: `url(${call.image})`
                        }}
                      />

                      {/* Overlay oscuro */}
                      <div className="absolute inset-0 bg-black/50 group-hover:bg-black/40 transition-all duration-500"></div>
                      
                      {/* Icono pequeño arriba */}
                      <div className="absolute top-4 right-4 z-20">
                        <div className="bg-white/10 backdrop-blur-md rounded-full p-2 text-white/70 border border-white/10 group-hover:text-white transition-colors">
                          <call.icon size={16} />
                        </div>
                      </div>

                      {/* Contenido */}
                      <div className="absolute inset-0 z-20 p-6 flex flex-col justify-end">
                        <div className="flex flex-col gap-2">
                          <span className="text-[9px] font-extrabold text-[var(--color-accent-400)] tracking-[0.2em] uppercase">
                            {call.category}
                          </span>

                          <h3 className="text-xl font-extrabold text-white leading-tight tracking-tight">
                            {call.title}
                          </h3>

                          <div className="mt-3">
                            <Badge 
                              className={`
                                ${call.variant === 'danger' ? 'bg-[var(--color-danger)]' : 
                                  call.variant === 'warning' ? 'bg-[var(--color-warning)]' : 
                                  call.variant === 'info' ? 'bg-[var(--color-info)]' : 'bg-[var(--text-secondary)]'}
                                text-white border-0 font-extrabold text-[8px] px-4 py-2 rounded-full uppercase tracking-widest
                              `}
                            >
                              {call.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>
                ))}
              </InfiniteCarousel>
            </div>
          </div>

          {/* 3. SECCIÓN: BITÁCORA */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[var(--border-subtle)] pb-4 gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 text-[var(--text-primary)] rounded-lg shrink-0">
                  <MessageSquare size={20} />
                </div>
                <h2 className="text-sm sm:text-lg font-bold text-[var(--text-primary)]">Bitácora — Últimas actualizaciones</h2>
              </div>
              <Button 
                variant="ghost" 
                className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] hover:gap-3 transition-all h-auto w-auto p-0 hover:bg-transparent border-none uppercase-none tracking-normal"
              >
                Ver todo <ArrowRight size={18} />
              </Button>
            </div>

            <StaggerList className="flex flex-col gap-3">
              {[1, 2].map((item) => (
                <div key={item} className="group cursor-pointer">
                  <Card className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[var(--border-subtle)] bg-slate-50/30 hover:bg-white hover:shadow-lg hover:border-[var(--text-primary)]/20 transition-all">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[var(--text-primary)] group-hover:scale-110 transition-transform">
                        <CheckCircle2 size={24} />
                      </div>
                      <div className="flex flex-col gap-1">
                        <h4 className="font-bold text-[var(--text-primary)] group-hover:text-[var(--text-primary)] transition-colors">
                          Revisión de metodología actualizada
                        </h4>
                        <p className="text-xs text-[var(--text-muted)]">
                          EcoTech 2024 <span className="mx-1">·</span> ayer, 4:00 pm
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 self-start sm:self-center">Completado</Badge>
                  </Card>
                </div>
              ))}
            </StaggerList>
          </div>

        </div>
      </PageWrapper>
  );
}

function DashboardProjectState({ message }: { message: string }) {
  return (
    <Card className="min-h-[300px] flex items-center justify-center border-[var(--border-subtle)]">
      <p className="text-sm font-bold text-[var(--text-muted)]">{message}</p>
    </Card>
  );
}
