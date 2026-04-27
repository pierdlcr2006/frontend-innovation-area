import { useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { 
  CheckCircle2, 
  Calendar, 
  Users, 
  LayoutGrid, 
  Send, 
  Circle,
  Clock,
  FileText,
  AlertCircle
} from 'lucide-react';

import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { ConvocatoriaHero } from '../../../components/convocatoria/ConvocatoriaHero.tsx';
import { PostulacionWizard } from '../../../components/convocatoria/PostulacionWizard.tsx';
import { MOCK_CONVOCATORIAS } from '../../../lib/mockData.ts';
import { PROJECT_STATUS } from '../../../lib/constants.ts';
import { cn } from '../../../lib/utils.ts';
import { Modal, ModalTrigger } from '../../../components/ui/Modal.tsx';
import { gsap } from '../../../lib/gsapConfig.ts';
import { useGSAP } from '@gsap/react';
import { Breadcrumbs } from '../../../components/ui/Breadcrumbs.tsx';

const TABS = ['General', 'Requisitos', 'Fechas', 'Consultas'];

export function ConvocatoriaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const convocatoria = MOCK_CONVOCATORIAS.find(c => c.id === id) || MOCK_CONVOCATORIAS[0];
  const [activeTab, setActiveTab] = useState('General');
  
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline();
    tl.from('.conv-hero', { opacity: 0, y: -20, duration: 0.6 })
      .from('.conv-tab', { opacity: 0, y: 10, stagger: 0.1, duration: 0.4 }, '-=0.3')
      .from('.conv-content', { opacity: 0, x: -20, duration: 0.5 }, '-=0.2')
      .from('.conv-sidebar', { opacity: 0, x: 20, duration: 0.5 }, '-=0.4');
  }, { scope: containerRef, dependencies: [id] });

  return (
    <PageWrapper className="pb-20">
        <div ref={containerRef}>
          {/* Breadcrumbs Navigation */}
          <div className="mb-6">
            <Breadcrumbs items={[
              { label: 'INICIO', href: '/dashboard' },
              { label: convocatoria.title, active: true }
            ]} />
          </div>

          <div className="conv-hero">
            <ConvocatoriaHero 
              title={convocatoria.title}
              area={convocatoria.area}
              institution={convocatoria.institution}
              status={convocatoria.status}
              image={convocatoria.image}
            />
          </div>

          {/* Tabs Section */}
          <div className="flex items-center border-b border-slate-200 mb-6 sm:mb-10 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "conv-tab px-4 sm:px-8 py-3 sm:py-4 text-xs sm:text-sm font-bold transition-all border-b-2 relative whitespace-nowrap",
                  activeTab === tab 
                    ? "text-[var(--color-brand-700)] border-[var(--color-brand-700)]" 
                    : "text-slate-400 border-transparent hover:text-slate-600"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex flex-col md:grid md:grid-cols-12 gap-6 md:gap-8 lg:gap-10">
            {/* Main Content */}
            <div className="conv-content md:col-span-7 lg:col-span-8 flex flex-col gap-8 lg:gap-14">
              <section>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-[var(--color-brand-500)] rounded-full" />
                  Descripción de la Convocatoria
                </h3>
                <Card className="p-8 bg-slate-50/50 border-slate-100 rounded-[24px]">
                  <div className="flex items-start gap-4">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                    <p className="text-[var(--text-secondary)] leading-relaxed text-lg">
                      {convocatoria.description}
                    </p>
                  </div>
                </Card>
              </section>

              <section>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-[var(--color-brand-500)] rounded-full" />
                  Objetivos Principales
                </h3>
                <Card className="p-8 bg-slate-50/50 border-slate-100 rounded-[24px]">
                  <div className="flex flex-col gap-6">
                    {convocatoria.objectives.map((obj, i) => (
                      <div key={i} className="flex items-start gap-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                        <span className="text-[var(--text-secondary)] font-medium leading-relaxed text-lg">{obj}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </section>

              <section>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-[var(--color-brand-500)] rounded-full" />
                  Requisitos de Postulación
                </h3>
                <Card className="p-8 bg-slate-50/50 border-slate-100 rounded-[24px]">
                  <ul className="flex flex-col gap-5">
                    <li className="flex items-center gap-4 text-[var(--text-secondary)] font-medium text-lg">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                      Estudiantes de 6to ciclo en adelante.
                    </li>
                    <li className="flex items-center gap-4 text-[var(--text-secondary)] font-medium text-lg">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                      Conocimientos en sistemas de energía o electrónica básica.
                    </li>
                    <li className="flex items-center gap-4 text-[var(--text-secondary)] font-medium text-lg">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                      Disponibilidad de 10 horas semanales.
                    </li>
                  </ul>
                </Card>
              </section>

              <section>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-[var(--color-brand-500)] rounded-full" />
                  Cronograma de la Convocatoria
                </h3>
                <Card className="p-10 bg-slate-50/50 border-slate-100 rounded-[24px]">
                  <div className="flex flex-col gap-0 pl-4 border-l-2 border-slate-100 ml-3">
                    <TimelineItem 
                      title="Apertura de Convocatoria" 
                      desc="Inicia la recepción de propuestas." 
                      badge="Ya inició" 
                      status="completed" 
                    />
                    <TimelineItem 
                      title="Cierre de Postulaciones" 
                      desc="Fecha límite para enviar el formulario y adjuntos." 
                      badge="Cierre 20 Abr" 
                      status="current" 
                    />
                    <TimelineItem 
                      title="Proceso de Evaluación" 
                      desc="Los mentores revisarán y validarán las propuestas enviadas." 
                      badge="Próximamente" 
                      status="upcoming" 
                    />
                    <TimelineItem 
                      title="Publicación de Resultados" 
                      desc="Anuncio de los equipos seleccionados para participar en el proyecto." 
                      badge="Próximamente" 
                      status="upcoming" 
                      isLast
                    />
                  </div>
                </Card>
              </section>
            </div>

            {/* Sidebar Details */}
            <div className="conv-sidebar md:col-span-5 lg:col-span-4 flex flex-col gap-6">
              <Card className="p-8 border-[var(--border-subtle)] shadow-sm bg-slate-50/50">
                <h4 className="text-sm font-bold text-[var(--text-primary)] mb-8 tracking-tight uppercase">Detalles de la convocatoria</h4>
                
                <div className="flex flex-col gap-8 mb-10">
                  <DetailItem icon={<LayoutGrid size={20} />} label="CATEGORÍA" value={convocatoria.category} />
                  <DetailItem icon={<Calendar size={20} />} label="FIN DE CONVOCATORIA" value={convocatoria.closingDate} />
                  <DetailItem icon={<Users size={20} />} label="VACANTES" value={`${convocatoria.vacancies} plazas`} />
                </div>

                <div className="flex flex-col gap-4">
                  <Modal>
                    <ModalTrigger asChild>
                      <button className="w-full py-4 px-6 bg-[var(--text-primary)] text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-[#051125] transition-all shadow-lg active:scale-95 group">
                        Postular al proyecto
                        <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                      </button>
                    </ModalTrigger>
                    <PostulacionWizard />
                  </Modal>
                </div>
              </Card>

              {/* Status Tracking Card */}
              <PostulationStatusCard status="review" />
            </div>
          </div>
        </div>
      </PageWrapper>
  );
}

function PostulationStatusCard({ status }: { status: keyof typeof PROJECT_STATUS }) {
  const currentStatus = PROJECT_STATUS[status] || PROJECT_STATUS.review;

  return (
    <Card className="p-6 border-[var(--border-subtle)] shadow-sm bg-white overflow-hidden relative group">
      <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-110" />
      
      <div className="relative flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-[var(--text-primary)]">
                <Clock size={20} />
             </div>
             <h4 className="text-xs font-black text-[var(--text-primary)] uppercase tracking-tight">Estado Real</h4>
          </div>
          <div 
            className="px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider"
            style={{ backgroundColor: currentStatus.bg, color: currentStatus.color }}
          >
            {currentStatus.label}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-1">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Última actualización</span>
            <span className="text-xs font-bold text-slate-600">Hace 2 horas por Comité CDI</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3">
            <div className="mt-0.5 text-amber-500 shrink-0">
              <AlertCircle size={14} />
            </div>
            <p className="text-[10px] font-bold text-slate-500 leading-relaxed">
              Tu postulación está siendo revisada por los mentores del área. Recibirás una notificación en cuanto el estado cambie.
            </p>
          </div>
        </div>

        <button className="w-full py-3 bg-white border border-slate-200 text-[var(--text-primary)] rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-all active:scale-95">
          <FileText size={14} className="text-slate-400" />
          Ver mi propuesta
        </button>
      </div>
    </Card>
  );
}

function TimelineItem({ title, desc, badge, status, isLast }: { 
  title: string, 
  desc: string, 
  badge: string, 
  status: 'completed' | 'current' | 'upcoming',
  isLast?: boolean
}) {
  return (
    <div className={cn("relative pl-12 pb-12", isLast && "pb-0")}>
      {/* Dot */}
      <div className={cn(
        "absolute left-[-13px] top-1 w-6 h-6 rounded-full border-[5px] border-white shadow-md z-10 flex items-center justify-center",
        status === 'completed' && "bg-emerald-500",
        status === 'current' && "bg-amber-500",
        status === 'upcoming' && "bg-slate-200"
      )}>
        {status === 'completed' ? (
          <CheckCircle2 size={12} className="text-white" />
        ) : status === 'current' ? (
          <Circle size={8} fill="currentColor" className="text-white" />
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        <h4 className="font-bold text-xl text-[var(--text-primary)] leading-none">{title}</h4>
        <p className="text-base text-slate-400 font-medium leading-relaxed">{desc}</p>
        <div className={cn(
          "inline-flex self-start px-4 py-1.5 rounded-xl text-[11px] font-bold tracking-widest uppercase",
          status === 'completed' && "bg-blue-50 text-blue-600 border border-blue-100",
          status === 'current' && "bg-amber-50 text-amber-600 border border-amber-100",
          status === 'upcoming' && "bg-slate-100 text-slate-400 border border-slate-200"
        )}>
          {badge}
        </div>
      </div>
    </div>
  );
}

function DetailItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex items-center gap-5">
      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm shrink-0">
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="text-[9px] font-bold text-slate-400 tracking-[0.1em] mb-0.5">{label}</span>
        <span className="text-sm font-bold text-[var(--text-primary)]">{value}</span>
      </div>
    </div>
  );
}
