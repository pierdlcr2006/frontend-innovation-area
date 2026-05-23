import { Mail, ShieldCheck, Target, Zap, LayoutDashboard, FileCheck, Calendar } from 'lucide-react';
import { useMediaQuery } from 'react-responsive';

import { Card } from '../../../components/ui/Card.tsx';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { Badge } from '../../../components/ui/Badge.tsx';
import { Button } from '../../../components/ui/Button.tsx';
import { Breadcrumbs } from '../../../components/ui/Breadcrumbs.tsx';
import { MOCK_TEAM_MEMBERS } from '../../../lib/mockData.ts';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../../lib/gsapConfig.ts';
import { useRef } from 'react';
import { cn } from '../../../lib/utils.ts';

/**
 * TeamMembersPage — PAR-06
 * Estilo: Full-bleed (2 columnas que cubren todo el fondo)
 * Columna Izquierda: Integrantes (Claro)
 * Columna Derecha: Panel de Control (Oscuro Tech)
 */

export function TeamMembersPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isMobileView = useMediaQuery({ query: '(max-width: 1023px)' });

  // Mock data para cálculos
  const stats = {
    approvedDeliverables: 6,
    totalDeliverables: 8,
    onTimeMilestones: 12,
    totalMilestones: 15,
  };

  const deliverableRate = stats.approvedDeliverables / stats.totalDeliverables;
  const milestoneRate = stats.onTimeMilestones / stats.totalMilestones;
  const totalScore = (deliverableRate + milestoneRate) / 2;

  const getHealthStatus = () => {
    if (totalScore >= 0.8) return { label: 'EXCELENTE', color: 'text-emerald-400' };
    if (totalScore >= 0.5) return { label: 'BUENA', color: 'text-cyan-400' };
    return { label: 'CRÍTICA', color: 'text-rose-500' };
  };

  const health = getHealthStatus();

  useGSAP(() => {
    const tl = gsap.timeline();
    
    tl.fromTo('.header-section', 
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.6 }
    )
    .fromTo('.member-row', 
      { opacity: 0, x: isMobileView ? 0 : -30, y: isMobileView ? 20 : 0 },
      { opacity: 1, x: 0, y: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' },
      "-=0.3"
    )
    .fromTo('.stats-panel-content', 
      { opacity: 0, x: isMobileView ? 0 : 30, y: isMobileView ? 20 : 0 },
      { opacity: 1, x: 0, y: 0, duration: 0.6, ease: 'power2.out' },
      "-=0.5"
    );
  }, { scope: containerRef, dependencies: [isMobileView] });

  return (
    <div ref={containerRef} className="flex flex-col lg:flex-row h-full w-full overflow-hidden bg-white">
        
        {/* ─── COLUMNA IZQUIERDA: Integrantes (Roster) ─── */}
        <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar-minimal p-4 md:p-6 lg:p-8">
          <div className="max-w-3xl w-full mx-auto">
            {/* Header Section */}
            <div className="header-section opacity-0 mb-10 lg:mb-16">
              <Breadcrumbs 
                items={[
                  { label: 'INICIO', href: '/dashboard' },
                  { label: 'Miembros del Equipo', active: true }
                ]} 
                className="mb-6"
              />
              <div className="flex items-center gap-3 text-[var(--color-brand-600)] font-bold text-[10px] md:text-xs tracking-[0.2em] uppercase mb-4">
                <div className="w-8 md:w-12 h-[2px] bg-[var(--color-brand-500)]" />
                GESTIÓN DE TALENTO · CDI
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-7xl font-black tracking-tighter text-[var(--text-primary)] leading-none">
                Miembros <br />
                <span className="text-[var(--color-brand-500)]">/ Roles</span>
              </h1>
            </div>

            <div className="flex items-center justify-between mb-6 md:mb-8 border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">Integrantes del Equipo</span>
              <span className="text-xs font-bold text-[var(--color-brand-600)] bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
                {MOCK_TEAM_MEMBERS.length} Total
              </span>
            </div>

            <div className="flex flex-col gap-4 lg:gap-6 pb-12">
              {MOCK_TEAM_MEMBERS.map((member) => (
                <Card key={member.id} className="member-row opacity-0 group p-5 lg:p-8 flex items-center gap-6 lg:gap-10 hover:border-[var(--color-brand-400)] hover:shadow-2xl transition-all bg-white border-slate-100 rounded-[24px] lg:rounded-[32px] shadow-sm">
                  <div className="relative shrink-0">
                    <Avatar src={member.avatar} fallback={member.name.substring(0, 2)} className="w-12 h-12 lg:w-20 lg:h-20 border-2 border-white shadow-md" />
                    {member.isLeader && (
                      <div className="absolute -top-1 -right-1 bg-amber-500 text-white p-1.5 rounded-full shadow-lg border-2 border-white">
                        <ShieldCheck size={14} />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col gap-1 min-w-0">
                    <h3 className="text-base lg:text-2xl font-bold text-[var(--text-primary)] group-hover:text-[var(--color-brand-700)] transition-colors truncate">{member.name}</h3>
                    <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4">
                      <span className="text-[10px] lg:text-[12px] font-bold text-[var(--color-brand-600)] uppercase tracking-[0.15em] whitespace-nowrap">{member.role}</span>
                      <div className="hidden md:block w-1.5 h-1.5 rounded-full bg-slate-200 shrink-0" />
                      <span className="text-xs lg:text-sm text-[var(--text-muted)] font-medium truncate">{member.email}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <Badge variant={member.isLeader ? 'info' : 'neutral'} className="hidden sm:flex min-w-[90px] justify-center py-2 rounded-xl text-[10px] font-black tracking-widest">
                      {member.isLeader ? 'LÍDER' : 'MIEMBRO'}
                    </Badge>
                    <Button 
                      variant="ghost" 
                      className="p-3 lg:p-4 h-auto w-auto text-slate-300 hover:text-[var(--color-brand-600)] hover:bg-blue-50 rounded-2xl transition-all border border-transparent hover:border-blue-100 shrink-0 uppercase-none tracking-normal"
                    >
                      <Mail size={22} />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* ─── COLUMNA DERECHA: Panel de Control (Insights) ─── */}
        <div className="w-full lg:w-[450px] xl:w-[550px] bg-[var(--color-brand-500)] text-white overflow-y-auto custom-scrollbar-minimal-light flex flex-col relative">
          {/* Decorative gradients */}
          <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.1),transparent_50%)] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-full h-full bg-[radial-gradient(circle_at_bottom_left,rgba(2,11,26,0.5),transparent_50%)] pointer-events-none" />
          
          <div className="stats-panel-content opacity-0 p-8 md:p-12 lg:p-16 flex flex-col h-full min-h-0 relative z-10">
            <div className="flex items-center gap-5 mb-12 md:mb-20">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 shadow-2xl backdrop-blur-md">
                <LayoutDashboard size={28} className="text-cyan-400" />
              </div>
              <div>
                <h3 className="text-2xl lg:text-3xl font-bold tracking-tight">Panel de Control</h3>
                <p className="text-xs lg:text-sm text-white/50 font-medium tracking-wide">Insights Operativos · CDI</p>
              </div>
            </div>

            <div className="flex flex-col gap-8 md:gap-12 flex-1">
              <InsightItem 
                icon={<FileCheck className="text-emerald-400" />} 
                label="Entregables Aprobados" 
                value={`${Math.round(deliverableRate * 100)}%`} 
                desc={`${stats.approvedDeliverables} de ${stats.totalDeliverables} validados`}
              />
              <InsightItem 
                icon={<Target className="text-amber-400" />} 
                label="Hitos de Innovación" 
                value={`${stats.onTimeMilestones}/${stats.totalMilestones}`} 
                desc="Progreso real vs cronograma"
              />
              <InsightItem 
                icon={<Calendar className="text-cyan-400" />} 
                label="Próxima Entrega" 
                value="03 May" 
                desc="Quedan 8 días hábiles"
              />
            </div>

            <div className="mt-20 pt-12 border-t border-white/10">
              <div className="flex flex-col gap-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.3em] mb-2">Proyecto Activo</span>
                    <h4 className="text-xl lg:text-2xl font-bold text-white leading-tight">Innovación Sostenible · Tecsup</h4>
                    <span className="text-xs text-cyan-400 font-bold mt-2 tracking-wide">Cierre: 15 Dic 2026</span>
                  </div>

                  <div className="flex items-center gap-4 bg-white/5 p-4 md:p-6 rounded-3xl border border-white/10 backdrop-blur-sm">
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Salud</span>
                      <span className={cn("text-3xl lg:text-4xl font-black tracking-tighter", health.color)}>
                        {health.label}
                      </span>
                    </div>
                    <Zap size={32} className="text-amber-400 fill-amber-400 animate-pulse" />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <Button className="bg-white text-[var(--color-brand-900)] hover:bg-slate-100 rounded-2xl h-14 md:h-16 font-black text-xs tracking-widest shadow-xl">
                    BITÁCORA
                  </Button>
                  <Button variant="ghost" className="border-white/20 text-white hover:bg-white/10 rounded-2xl h-14 md:h-16 font-black text-xs tracking-widest border">
                    CRONOGRAMA
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}

function InsightItem({ icon, label, value, desc }: { icon: React.ReactNode, label: string, value: string, desc: string }) {
  return (
    <div className="flex gap-6 lg:gap-8 group">
      <div className="w-14 h-14 lg:w-20 lg:h-20 bg-white/5 rounded-[24px] lg:rounded-[32px] flex items-center justify-center shrink-0 border border-white/10 group-hover:border-cyan-400/50 transition-all shadow-lg group-hover:shadow-cyan-400/10">
        <div className="w-6 h-6 lg:w-8 lg:h-8 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <div className="flex flex-col justify-center">
        <span className="text-[10px] lg:text-[11px] font-bold text-white/40 uppercase tracking-[0.2em] mb-1">{label}</span>
        <span className="text-3xl lg:text-5xl font-black tracking-tighter leading-none mb-2">{value}</span>
        <p className="text-[10px] lg:text-[12px] font-bold text-white/30">{desc}</p>
      </div>
    </div>
  );
}
