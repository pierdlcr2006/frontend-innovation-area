import { useState, useMemo } from 'react';
import { 
  Calendar, 
  Clock, 
  Video, 
  MapPin, 
  FileText, 
  CheckCircle2, 
  ChevronRight,
  ChevronLeft,
  Search,
  ExternalLink
} from 'lucide-react';
import { Button } from '../../../components/ui/Button.tsx';
import { Badge } from '../../../components/ui/Badge.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { ProjectSelectionCard } from '../../../components/ui/ProjectSelectionCard.tsx';
import { 
  MOCK_MY_TEAM_PROJECTS, 
  MOCK_SESSIONS_AND_ACTAS,
  type SessionActa
} from '../../../lib/mockData.ts';
import { cn } from '../../../lib/utils.ts';
import { useMediaQuery } from 'react-responsive';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';

/**
 * AsesorSessionsPage — PAR-09 (Part 2)
 * Scheduled sessions and meeting minutes (actas).
 */

export function AsesorSessionsPage() {
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [selectedProjectId, setSelectedProjectId] = useState<string>(MOCK_MY_TEAM_PROJECTS[0].id);
  const [showProjectList, setShowProjectList] = useState(false);
  const [activeTab, setActiveTab] = useState<'sessions' | 'actas'>('sessions');
  const [selectedActaId, setSelectedActaId] = useState<string | null>(null);

  const projectSessions = useMemo(() => {
    return MOCK_SESSIONS_AND_ACTAS.filter(s => s.projectId === selectedProjectId && s.status === 'upcoming');
  }, [selectedProjectId]);

  const projectActas = useMemo(() => {
    return MOCK_SESSIONS_AND_ACTAS.filter(s => s.projectId === selectedProjectId && s.status === 'completed');
  }, [selectedProjectId]);

  const selectedActa = useMemo(() => {
    return MOCK_SESSIONS_AND_ACTAS.find(s => s.id === selectedActaId);
  }, [selectedActaId]);

  return (
    <div className="flex flex-col md:flex-row h-full overflow-hidden bg-white">
      
      {/* ─── MAIN AREA ─── */}
      <main className={cn(
        "flex-1 flex flex-col min-w-0 bg-slate-50/30 overflow-y-auto custom-scrollbar transition-all",
        isMobile && showProjectList ? "hidden" : "flex"
      )}>
        <PageWrapper
          title={selectedActaId ? "Detalle de Acta" : "Sesiones y Actas"}
          breadcrumbs={selectedActaId ? [
            { label: 'Sesiones y Actas', onClick: () => setSelectedActaId(null) },
            { label: 'Acta', active: true }
          ] : [
            { label: 'Sesiones y Actas', active: true }
          ]}
          fullWidth
          className="flex-1 flex flex-col"
          action={
            isMobile && (
              <Button variant="ghost" size="sm" onClick={() => setShowProjectList(true)} className="bg-white border border-slate-200">
                <Search size={16} className="mr-1" />
                Proyectos
              </Button>
            )
          }
        >
          <div className="px-6 pb-12 max-w-5xl mx-auto w-full">
            
            {!selectedActaId ? (
              <>
                {/* Tabs */}
                <div className="flex p-1 bg-slate-100 rounded-2xl w-fit mb-8">
                  <button
                    onClick={() => setActiveTab('sessions')}
                    className={cn(
                      "px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2",
                      activeTab === 'sessions' 
                        ? "bg-white text-[var(--text-primary)] shadow-sm" 
                        : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <Calendar size={18} />
                    Próximas Sesiones
                    {projectSessions.length > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[var(--color-brand-500)] text-white text-[10px] flex items-center justify-center ml-1">
                        {projectSessions.length}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('actas')}
                    className={cn(
                      "px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2",
                      activeTab === 'actas' 
                        ? "bg-white text-[var(--text-primary)] shadow-sm" 
                        : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <FileText size={18} />
                    Historial de Actas
                  </button>
                </div>

                {/* Tab Content */}
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  {activeTab === 'sessions' ? (
                    <div className="space-y-4">
                      {projectSessions.length > 0 ? (
                        projectSessions.map(session => (
                          <SessionCard key={session.id} session={session} />
                        ))
                      ) : (
                        <EmptyState 
                          icon={Calendar} 
                          title="No hay sesiones programadas" 
                          description="Tu asesor aún no ha agendado la próxima reunión de seguimiento."
                        />
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {projectActas.length > 0 ? (
                        projectActas.map(acta => (
                          <ActaCard key={acta.id} acta={acta} onClick={() => setSelectedActaId(acta.id)} />
                        ))
                      ) : (
                        <div className="col-span-full">
                          <EmptyState 
                            icon={FileText} 
                            title="Aún no hay actas registradas" 
                            description="Las actas aparecerán aquí una vez que completes tus sesiones con el asesor."
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                {selectedActa && <ActaDetail acta={selectedActa} />}
              </div>
            )}
          </div>
        </PageWrapper>
      </main>

      {/* ─── RIGHT SIDEBAR ─── */}
      <aside className={cn(
        "w-full md:w-[280px] lg:w-[320px] shrink-0 bg-white flex flex-col border-l border-slate-100 transition-all",
        isMobile && !showProjectList ? "hidden" : "flex"
      )}>
        <div className="p-5 lg:p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isMobile && (
              <Button variant="ghost" size="sm" onClick={() => setShowProjectList(false)} className="p-0 h-8 w-8 rounded-full mr-1">
                <ChevronLeft size={20} />
              </Button>
            )}
            <h2 className="text-sm lg:text-base font-bold text-[var(--text-primary)] tracking-tight">Proyectos & Sesiones</h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6 custom-scrollbar-minimal flex flex-col gap-3">
          <h3 className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Mis Proyectos</h3>
          {MOCK_MY_TEAM_PROJECTS.map((project) => (
            <ProjectSelectionCard 
              key={project.id}
              project={project}
              isActive={selectedProjectId === project.id}
              onClick={() => {
                setSelectedProjectId(project.id);
                setSelectedActaId(null);
                if (isMobile) setShowProjectList(false);
              }}
            />
          ))}
        </div>
      </aside>
    </div>
  );
}

/** Session Card for upcoming meetings */
function SessionCard({ session }: { session: SessionActa }) {
  return (
    <Card className="p-6 border-none shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center gap-6 group">
      <div className="w-16 h-16 rounded-2xl bg-[var(--color-brand-50)] text-[var(--color-brand-600)] flex flex-col items-center justify-center shrink-0 border border-[var(--color-brand-100)] group-hover:bg-[var(--color-brand-100)] transition-colors">
         <span className="text-[10px] font-black uppercase leading-none mb-1">
           {new Date(session.date).toLocaleDateString('es-ES', { month: 'short' })}
         </span>
         <span className="text-xl font-black leading-none">
           {new Date(session.date).getDate()}
         </span>
      </div>
      
      <div className="flex-1 min-w-0">
        <h4 className="text-base font-black text-[var(--text-primary)] mb-2 tracking-tight">{session.title}</h4>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Clock size={14} className="text-slate-400" />
            {session.time}
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            {session.type === 'virtual' ? (
              <><Video size={14} className="text-blue-500" /> Enlace Virtual</>
            ) : (
              <><MapPin size={14} className="text-orange-500" /> {session.location}</>
            )}
          </div>
        </div>
      </div>

      <div className="shrink-0 w-full md:w-auto mt-4 md:mt-0">
        {session.type === 'virtual' && session.link ? (
          <a 
            href={session.link} 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-full md:w-auto h-10 px-6 rounded-xl bg-[var(--text-primary)] hover:bg-[#0c1a2e] text-white flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-wider transition-all active:scale-95 shadow-lg"
          >
            Unirse a reunión
            <ExternalLink size={14} />
          </a>
        ) : (
          <Badge variant="default" className="h-10 px-6 border-slate-200 text-slate-500 font-bold bg-white">
            Sesión Presencial
          </Badge>
        )}
      </div>
    </Card>
  );
}

/** Acta Card for history */
function ActaCard({ acta, onClick }: { acta: SessionActa; onClick: () => void }) {
  return (
    <Card 
      onClick={onClick}
      className="p-5 border-none shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group"
    >
      <div className="flex items-center justify-between mb-4">
        <Badge className="bg-slate-100 text-slate-500 border-none font-black text-[9px] uppercase tracking-wider">
          Acta #{acta.id}
        </Badge>
        <span className="text-[10px] font-bold ">
          {new Date(acta.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'long' })}
        </span>
      </div>
      
      <h4 className="text-sm font-black text-[var(--text-primary)] mb-3 tracking-tight group-hover:text-[var(--color-brand-600)] transition-colors">
        {acta.title}
      </h4>
      
      <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">
        {acta.acta?.summary}
      </p>
      
      <div className="flex items-center justify-between pt-4 border-t border-slate-50">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-[var(--color-success)] bg-[var(--color-success-bg)] px-2 py-1 rounded-lg">
          <CheckCircle2 size={12} />
          VALIDADA
        </div>
        <div className="flex items-center gap-1 text-[10px] font-bold group-hover:text-[var(--text-primary)] transition-colors">
          Ver detalle
          <ChevronRight size={14} />
        </div>
      </div>
    </Card>
  );
}

/** Detailed Acta View — Document Style */
function ActaDetail({ acta }: { acta: SessionActa }) {
  return (
    <Card className="bg-white border-none shadow-2xl shadow-slate-200/60 overflow-hidden flex flex-col min-h-[800px] max-w-4xl mx-auto">
      {/* Paper Header */}
      <div className="p-12 pb-8 border-b border-slate-100 bg-slate-50/30">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2 block">Documento Oficial de Seguimiento</span>
            <h2 className="text-3xl font-black text-[var(--text-primary)] tracking-tight leading-none">{acta.title}</h2>
          </div>
          <div className="text-right">
            <Badge variant="success" className="py-2 px-4 rounded-xl font-bold flex items-center gap-2 shadow-sm bg-emerald-500 text-white border-none">
              <CheckCircle2 size={16} />
              VALIDADA
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Fecha de Sesión</span>
            <p className="text-xs font-bold text-slate-700">{new Date(acta.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Hora / Duración</span>
            <p className="text-xs font-bold text-slate-700">{acta.time} (60 min)</p>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Modalidad</span>
            <p className="text-xs font-bold text-slate-700 uppercase">{acta.type === 'virtual' ? 'Virtual' : 'Presencial'}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">ID de Acta</span>
            <p className="text-xs font-bold text-slate-700">#CDI-{acta.id.substring(0, 6).toUpperCase()}</p>
          </div>
        </div>
      </div>

      {/* Paper Body */}
      <div className="p-12 space-y-12">
        
        {/* 1. Asistencia (First as requested) */}
        <section>
          <h3 className="text-sm font-black  uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-[var(--text-primary)] rounded-full" />
            Control de Asistencia
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {acta.acta?.attendance.map((person: { name: string; attended: boolean; avatar?: string }, i: number) => {
              const formattedName = person.name.split(' ').slice(0, 2).join(' ');
              
              return (
                <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
                  <Avatar 
                    src={person.avatar || `https://i.pravatar.cc/150?u=${i}`} 
                    fallback={person.name.substring(0, 2)} 
                    className="w-11 h-11 border-2 border-white shadow-sm shrink-0" 
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-slate-700 truncate">{formattedName}</p>
                    <span className={cn(
                      "text-[9px] font-black tracking-tight uppercase",
                      person.attended ? "text-emerald-500" : "text-rose-500"
                    )}>
                      {person.attended ? 'Presente' : 'Falta'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. Resumen Detallado */}
        <section>
          <h3 className="text-sm font-black  uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-[var(--text-primary)] rounded-full" />
            Resumen Ejecutivo
          </h3>
          <div className="prose prose-slate max-w-none">
            <p className="text-sm text-slate-600 leading-[1.8] font-medium text-justify">
              {acta.acta?.summary}
            </p>
          </div>
        </section>

        {/* 3. Acuerdos y Compromisos */}
        <section>
          <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-[var(--text-primary)] rounded-full" />
            Acuerdos y Compromisos
          </h3>
          <ul className="space-y-4 ml-2">
            {acta.acta?.agreements.map((ag: { id: string; task: string; dueDate: string; status: 'pending' | 'completed' }) => (
              <li key={ag.id} className="flex items-baseline gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0 mt-2" />
                <div className="flex-1 flex justify-between items-baseline gap-4">
                  <p className="text-sm font-bold text-slate-700">
                    {ag.task}
                  </p>
                  <span className="text-[11px] font-black  uppercase tracking-widest shrink-0">
                    Vence {ag.dueDate}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 4. Feedback del Mentor */}
        <section className="pt-8 border-t border-slate-100">
          <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-[var(--text-primary)] rounded-full" />
            Observaciones del Mentor
          </h3>
          <div className="p-8 bg-slate-50 rounded-[32px] border border-slate-100 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/50 rounded-full -mr-16 -mt-16" />
             <p className="text-sm text-slate-600 font-bold leading-relaxed italic relative z-10 text-center px-8 mb-8">
               "{acta.acta?.mentorFeedback}"
             </p>
             
             {/* Mentor Signature */}
             <div className="flex flex-col items-center relative z-10">
                {(() => {
                  const mentor = acta.acta?.attendance.find(p => p.role === 'Asesor');
                  return (
                    <>
                      <Avatar 
                        src={mentor?.avatar || "https://i.pravatar.cc/150?u=mentor"} 
                        fallback="DR" 
                        className="w-14 h-14 border-4 border-white shadow-md mb-3" 
                      />
                      <span className="text-xs font-black uppercase text-[var(--text-primary)] tracking-[0.2em] mb-1">
                        {mentor?.name || 'Dr. José Ramírez'}
                      </span>
                      <span className="text-[10px] font-bold text-[var(--text-primary)] uppercase tracking-widest">
                        {mentor?.role || 'Asesor Técnico CDI'}
                      </span>
                    </>
                  );
                })()}
             </div>
          </div>
        </section>
      </div>

      {/* Paper Footer */}
      <div className="mt-auto p-12 pt-8 border-t border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-[10px] font-bold text-slate-400 max-w-xs italic text-center md:text-left">
          Este documento es una evidencia formal de seguimiento y forma parte del expediente académico del proyecto.
        </p>
        <div className="flex gap-4">
           <Button variant="ghost" className="bg-white border border-slate-200 text-slate-500 hover:text-slate-700 h-11 px-8 rounded-xl font-black text-[11px]">
             DESCARGAR PDF
           </Button>
           <Button className="bg-[var(--text-primary)] hover:bg-[#0c1a2e] text-white h-11 px-10 rounded-xl font-black text-[11px] shadow-xl">
             VER ENTREGABLE
           </Button>
        </div>
      </div>
    </Card>
  );
}

/** Empty State Helper */
function EmptyState({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center bg-white rounded-[40px] border border-dashed border-slate-200">
       <div className="w-20 h-20 rounded-[32px] bg-slate-50 flex items-center justify-center text-slate-300 mb-6 border border-slate-100">
          <Icon size={40} strokeWidth={1.5} />
       </div>
       <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight mb-2">{title}</h3>
       <p className="text-sm font-medium text-slate-400 max-w-xs leading-relaxed">
         {description}
       </p>
    </div>
  );
}
