import { useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  Calendar, 
  Users, 
  LayoutGrid, 
  Send, 
  Bookmark,
  ArrowLeft
} from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell.tsx';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { ConvocatoriaHero } from '../../../components/convocatoria/ConvocatoriaHero.tsx';
import { PostulacionWizard } from '../../../components/convocatoria/PostulacionWizard.tsx';
import { MOCK_CONVOCATORIAS } from '../../../lib/mockData.ts';
import { cn } from '../../../lib/utils.ts';
import { Modal, ModalTrigger } from '../../../components/ui/Modal.tsx';
import { gsap } from '../../../lib/gsapConfig.ts';
import { useGSAP } from '@gsap/react';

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
    <AppShell>
      <PageWrapper className="pb-20">
        <div ref={containerRef}>
          {/* Back Nav */}
          <Link to="/dashboard" className="flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--color-brand-500)] transition-colors mb-6 group">
            <ArrowLeft size={18} />
            <span className="text-xs font-bold uppercase tracking-widest">Regresar</span>
          </Link>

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
            <div className="conv-content md:col-span-7 lg:col-span-8 flex flex-col gap-8 lg:gap-10">
              <section>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6">Descripción de la Convocatoria</h3>
                <p className="text-[var(--text-secondary)] leading-relaxed text-lg">
                  {convocatoria.description}
                </p>
              </section>

              <section>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6">Objetivos Principales</h3>
                <div className="flex flex-col gap-4">
                  {convocatoria.objectives.map((obj, i) => (
                    <div key={i} className="flex items-start gap-4">
                      <div className="mt-1 p-1 bg-blue-50 text-[var(--color-brand-500)] rounded-full shrink-0">
                        <CheckCircle2 size={18} />
                      </div>
                      <span className="text-[var(--text-secondary)] font-medium leading-snug">{obj}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Sidebar Details */}
            <div className="conv-sidebar md:col-span-5 lg:col-span-4 flex flex-col gap-6">
              <Card className="p-8 border-[var(--border-subtle)] shadow-sm bg-slate-50/50">
                <h4 className="text-sm font-bold text-[var(--text-primary)] mb-8 tracking-tight">Detalles de la convocatoria</h4>
                
                <div className="flex flex-col gap-8 mb-10">
                  <DetailItem icon={<LayoutGrid size={20} />} label="CATEGORÍA" value={convocatoria.category} />
                  <DetailItem icon={<Calendar size={20} />} label="FIN DE CONVOCATORIA" value={convocatoria.closingDate} />
                  <DetailItem icon={<Users size={20} />} label="VACANTES" value={`${convocatoria.vacancies} plazas`} />
                </div>

                <div className="flex flex-col gap-4">
                  <Modal>
                    <ModalTrigger asChild>
                      <button className="w-full py-4 px-6 bg-[var(--color-brand-700)] text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-[var(--color-brand-800)] transition-all shadow-lg active:scale-95 group">
                        Postular al proyecto
                        <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                      </button>
                    </ModalTrigger>
                    <PostulacionWizard />
                  </Modal>

                  <button className="w-full py-4 px-6 bg-white border border-slate-200 text-[var(--text-primary)] rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-50 transition-all active:scale-95">
                    <Bookmark size={18} className="text-slate-400" />
                    Guardar para después
                  </button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </PageWrapper>
    </AppShell>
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
