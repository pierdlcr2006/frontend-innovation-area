import { useState, useRef } from 'react';
import { 
  ArrowRightLeft, ExternalLink, 
  MessageSquare, LayoutGrid, CheckCircle2, 
  Megaphone, Leaf, 
  Stethoscope, Microscope, ArrowRight,
  ChevronLeft, ChevronRight, CloudSun
} from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell.tsx';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { Badge } from '../../../components/ui/Badge.tsx';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { ProgressBar } from '../../../components/ui/ProgressBar.tsx';
import { Button } from '../../../components/ui/Button.tsx';
import { StaggerList } from '../../../components/animations/StaggerList.tsx';
import { FadeIn } from '../../../components/animations/FadeIn.tsx';
import { gsap } from '../../../lib/gsapConfig.ts';

const MOCK_PROJECTS = [
  {
    id: 1,
    title: 'EcoTech 2024',
    stage: 'Etapa 2',
    progress: 60,
    phase: 'Prototipado',
    mentor: {
      name: 'Dr. José Ramírez',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
      online: true
    }
  },
  {
    id: 2,
    title: 'SmartCity IoT',
    stage: 'Etapa 3',
    progress: 85,
    phase: 'Pruebas Beta',
    mentor: {
      name: 'Dra. Elena Solís',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
      online: true
    }
  }
];

export function ParticipantDashboard() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const projectCardRef = useRef<HTMLDivElement>(null);
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const activeProject = MOCK_PROJECTS[activeProjectIdx];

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

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const scrollAmount = 300;
    const targetScroll = container.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount);
    
    gsap.to(container, {
      scrollLeft: targetScroll,
      duration: 0.6,
      ease: 'power2.out'
    });
  };

  const handleSwitchProject = () => {
    const nextIdx = (activeProjectIdx + 1) % MOCK_PROJECTS.length;
    
    // Premium Switch Animation
    const tl = gsap.timeline();
    
    tl.to(projectCardRef.current, {
      opacity: 0,
      y: 15,
      scale: 0.98,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => setActiveProjectIdx(nextIdx)
    });
    
    tl.fromTo(projectCardRef.current, 
      { opacity: 0, y: -15, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.7)' }
    );
  };

  return (
    <AppShell>
      <PageWrapper>
        <div className="flex flex-col gap-10 pb-10">
          
          {/* 1. SECCIÓN: PROYECTO ACTIVO */}
          <FadeIn>
            <div className="flex flex-col gap-6" ref={projectCardRef}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-[var(--text-muted)] font-bold text-[10px] tracking-widest uppercase">
                    PROYECTO ACTIVO 
                    <button 
                      onClick={handleSwitchProject}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-[var(--color-brand-500)] transition-all active:scale-90"
                      title="Cambiar proyecto"
                    >
                      <ArrowRightLeft size={16} />
                    </button>
                  </div>
                  <div className="flex items-center gap-4">
                    <h1 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">{activeProject.title}</h1>
                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">{activeProject.stage}</Badge>
                  </div>
                </div>
                <Button className="rounded-xl border-[var(--border-default)] bg-white hover:bg-slate-50 text-[var(--color-brand-500)] font-bold py-6 px-6 shadow-sm flex items-center gap-2 group">
                  Abrir proyecto <ExternalLink size={18} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Button>
              </div>

              <Card className="p-6 sm:p-8 bg-white border-[var(--border-subtle)] shadow-xl shadow-slate-200/50">
                <div className="flex flex-col gap-8">
                  {/* Status & Progress */}
                  <div className="flex flex-col gap-4">
                    <div className="flex justify-between items-end">
                      <span className="text-sm font-semibold text-[var(--text-secondary)]">
                        {activeProject.phase} <span className="mx-1 text-[var(--text-muted)] opacity-50">·</span> {activeProject.progress}% completado
                      </span>
                      <span className="text-lg font-bold text-[var(--color-brand-500)]">{activeProject.progress}%</span>
                    </div>
                    <ProgressBar 
                      value={activeProject.progress} 
                      height="sm" 
                      className="[&>div>div]:bg-[var(--color-brand-500)] rounded-full bg-slate-100" 
                    />
                  </div>

                  {/* Mentor Row */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center gap-4">
                      <Avatar 
                        src={activeProject.mentor.avatar} 
                        fallback={activeProject.mentor.name.substring(0, 2).toUpperCase()}
                        className="w-12 h-12 ring-4 ring-slate-50"
                      />
                      <div className="flex flex-col">
                        <span className="font-bold text-[var(--text-primary)]">{activeProject.mentor.name}</span>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${activeProject.mentor.online ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                          <span className="text-xs text-[var(--text-muted)] font-medium">En línea <span className="mx-1">·</span> Mentor</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge variant="neutral" className="bg-slate-100 text-slate-600">3 hitos pendientes</Badge>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </FadeIn>

          {/* 2. SECCIÓN: PRÓXIMAS CONVOCATORIAS (CARRUSEL) */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[var(--color-brand-500)] text-white rounded-lg shadow-lg shrink-0">
                  <LayoutGrid size={20} />
                </div>
                <h2 className="text-sm sm:text-lg font-bold text-[var(--color-brand-500)] uppercase tracking-widest">Próximas Convocatorias</h2>
              </div>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => scroll('left')}
                  className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[var(--color-brand-500)] transition-all shadow-sm"
                >
                  <ChevronLeft size={20} />
                </button>
                <button 
                  onClick={() => scroll('right')}
                  className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[var(--color-brand-500)] transition-all shadow-sm"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            <div className="relative">
              <div 
                ref={scrollContainerRef}
                className="flex overflow-x-auto pb-6 scrollbar-hide gap-5 -mx-4 px-4 sm:mx-0 sm:px-0 scroll-smooth"
              >
                <StaggerList className="flex gap-5">
                  {upcomingCalls.map((call) => (
                    <div key={call.id} className="min-w-[180px] sm:min-w-[220px] group cursor-pointer">
          <Card 
          className="p-0 overflow-hidden border-0 relative h-[250px] sm:h-[300px] shadow-xl group-hover:shadow-2xl transition-all duration-500 group"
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
                    ${call.variant === 'danger' ? 'bg-[#ff004c]' : 
                      call.variant === 'warning' ? 'bg-[#f59e0b]' : 
                      call.variant === 'info' ? 'bg-[#00a6ff]' : 'bg-[#334155]'}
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
                </StaggerList>
              </div>
            </div>
          </div>

          {/* 3. SECCIÓN: BITÁCORA */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[var(--border-subtle)] pb-4 gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 text-[var(--color-brand-500)] rounded-lg shrink-0">
                  <MessageSquare size={20} />
                </div>
                <h2 className="text-sm sm:text-lg font-bold text-[var(--text-primary)]">Bitácora — Últimas actualizaciones</h2>
              </div>
              <button className="flex items-center gap-2 text-sm font-bold text-[var(--color-brand-500)] hover:gap-3 transition-all">
                Ver todo <ArrowRight size={18} />
              </button>
            </div>

            <StaggerList className="flex flex-col gap-3">
              {[1, 2].map((item) => (
                <div key={item} className="group cursor-pointer">
                  <Card className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[var(--border-subtle)] bg-slate-50/30 hover:bg-white hover:shadow-lg hover:border-[var(--color-brand-500)]/20 transition-all">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[var(--color-brand-500)] group-hover:scale-110 transition-transform">
                        <CheckCircle2 size={24} />
                      </div>
                      <div className="flex flex-col gap-1">
                        <h4 className="font-bold text-[var(--text-primary)] group-hover:text-[var(--color-brand-500)] transition-colors">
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
    </AppShell>
  );
}
