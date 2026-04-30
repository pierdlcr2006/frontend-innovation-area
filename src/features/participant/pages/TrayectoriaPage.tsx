import { useState, useRef } from 'react';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { Button } from '../../../components/ui/Button.tsx';
import { Badge } from '../../../components/ui/Badge.tsx';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { ProgressBar } from '../../../components/ui/ProgressBar.tsx';
import { cn } from '../../../lib/utils.ts';
import { 
  Trophy, 
  History, 
  FileCheck, 
  BarChart3, 
  Download, 
  ExternalLink, 
  Search,
  ChevronRight,
  Star,
  Award,
  Calendar,
  MapPin,
  ClipboardCheck,
  MessageSquare,
  CheckCircle2
} from 'lucide-react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../../lib/gsapConfig.ts';

const TABS = [
  { id: 'grades', label: 'Calificaciones', icon: ClipboardCheck },
  { id: 'history', label: 'Historial', icon: History },
  { id: 'certificates', label: 'Certificados', icon: Award },
  { id: 'analytics', label: 'Desempeño', icon: BarChart3 },
];

export function TrayectoriaPage() {
  const [activeTab, setActiveTab] = useState('grades');
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from('.tray-header', { opacity: 0, y: -20, duration: 0.6, ease: 'power2.out' });
    gsap.from('.tray-tabs', { opacity: 0, y: 10, duration: 0.5, delay: 0.2, ease: 'power2.out' });
    gsap.from('.tray-content', { opacity: 0, scale: 0.98, duration: 0.4, delay: 0.4, ease: 'power1.out' });
  }, { scope: containerRef });

  return (
    <PageWrapper className="pb-20">
      <div ref={containerRef} className="flex flex-col gap-8">
        
        {/* Header */}
        <div className="tray-header flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-200">
              <Trophy size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-[var(--text-primary)]">Mi Trayectoria</h1>
              <p className="text-[var(--text-muted)] mt-1 font-medium italic">Tu legado de innovación en el CDI.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm">
             <div className="px-4 py-2 flex flex-col items-end">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Puntaje Global</span>
                <span className="text-xl font-black text-indigo-600">9.4/10</span>
             </div>
             <div className="w-px h-10 bg-slate-100" />
             <div className="px-4 py-2 flex flex-col items-end">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Logros</span>
                <span className="text-xl font-black text-[var(--text-primary)]">12</span>
             </div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="tray-tabs flex items-center gap-1 bg-slate-100/50 p-1.5 rounded-2xl w-fit border border-slate-200/50">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300",
                activeTab === tab.id 
                  ? "bg-white text-indigo-600 shadow-lg shadow-indigo-100" 
                  : "text-slate-400 hover:text-slate-600 hover:bg-white/40"
              )}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="tray-content min-h-[600px]">
          {activeTab === 'grades' && <GradesTab />}
          {activeTab === 'history' && <HistoryTab />}
          {activeTab === 'certificates' && <CertificatesTab />}
          {activeTab === 'analytics' && <AnalyticsTab />}
        </div>

      </div>
    </PageWrapper>
  );
}

// ─── TAB 1: GRADES & FEEDBACK ───
function GradesTab() {
  const evaluations = [
    { id: 1, milestone: 'Propuesta Inicial', score: 9.5, date: '15 Ene 2024', status: 'Aprobado', feedback: 'Excelente planteamiento del problema. Se recomienda profundizar en el análisis de competidores directos.', mentor: 'Dr. Ramírez' },
    { id: 2, milestone: 'Prototipado Alfa', score: 8.8, date: '12 Feb 2024', status: 'Aprobado', feedback: 'La arquitectura técnica es robusta, pero la interfaz de usuario necesita iteración en accesibilidad.', mentor: 'Ing. Morales' },
    { id: 3, milestone: 'Validación Técnica', score: 9.2, date: '05 Mar 2024', status: 'Aprobado', feedback: 'Resultados de pruebas contundentes. Gran trabajo en la optimización de recursos.', mentor: 'Dra. Solís' },
  ];

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid lg:grid-cols-3 gap-6">
        {evaluations.map((ev) => (
          <Card key={ev.id} className="p-6 border-[var(--border-subtle)] hover:border-indigo-200 transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{ev.date}</span>
                <h3 className="text-lg font-black text-[var(--text-primary)] mt-1">{ev.milestone}</h3>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-2xl font-black text-indigo-600">{ev.score}</span>
                <Badge variant="success" className="mt-1 text-[8px] uppercase">{ev.status}</Badge>
              </div>
            </div>
            
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 mb-6">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare size={14} className="text-indigo-500" />
                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Feedback del Mentor</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed italic">"{ev.feedback}"</p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
              <div className="flex items-center gap-2">
                <Avatar size="sm" fallback={ev.mentor[0]} className="w-6 h-6" />
                <span className="text-[10px] font-bold text-slate-500">{ev.mentor}</span>
              </div>
              <Button variant="ghost" size="sm" className="text-[9px] font-black uppercase text-indigo-600 h-8">
                Ver Rúbrica <ChevronRight size={14} className="ml-1" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── TAB 2: HISTORY ───
function HistoryTab() {
  const projects = [
    { id: 1, title: 'EcoTech Smart Grid', year: '2023', location: 'Sede Central', role: 'Líder de Proyecto', convocatoria: 'Innovación Sostenible', status: 'Finalizado', logo: 'E' },
    { id: 2, title: 'BioScan Mobile', year: '2022', location: 'Sede Norte', role: 'Integrante', convocatoria: 'Salud Digital', status: 'Finalizado', logo: 'B' },
  ];

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-[var(--text-primary)]">Proyectos Anteriores</h2>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm">
           <Search size={16} className="text-slate-400" />
           <input type="text" placeholder="Buscar proyecto..." className="bg-transparent border-none text-xs font-medium outline-none w-48" />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {projects.map((proj) => (
          <Card key={proj.id} className="p-8 border-none shadow-xl shadow-slate-200/50 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-[100px] -mr-8 -mt-8 transition-all group-hover:scale-150 group-hover:bg-indigo-100 duration-500" />
            
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-8">
                <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-3xl font-black shadow-lg shadow-indigo-200">
                  {proj.logo}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 font-black uppercase text-[8px] tracking-widest">{proj.status}</Badge>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{proj.year}</span>
                </div>
              </div>

              <h3 className="text-2xl font-black text-[var(--text-primary)] mb-2">{proj.title}</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Rol</span>
                  <span className="text-sm font-bold text-slate-700">{proj.role}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Convocatoria</span>
                  <span className="text-sm font-bold text-slate-700">{proj.convocatoria}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium col-span-2">
                  <MapPin size={12} /> {proj.location}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button className="flex-1 rounded-xl h-12 bg-[var(--text-primary)] hover:bg-[var(--text-primary)]/90 gap-2 font-black uppercase tracking-widest text-[10px]">
                  <FileCheck size={16} /> Ver Entregables
                </Button>
                <Button variant="ghost" className="w-12 h-12 rounded-xl border-slate-100 hover:bg-slate-50">
                  <ExternalLink size={18} />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── TAB 3: CERTIFICATES ───
function CertificatesTab() {
  const certs = [
    { id: 'CDI-2024-001', title: 'Líder de Proyecto Innovación Tecnológica', date: 'Marzo 2024', verified: true },
    { id: 'CDI-2023-042', title: 'Participación Destacada - Agrotech', date: 'Octubre 2023', verified: true },
    { id: 'CDI-2023-015', title: 'Certificación en Diseño de Prototipos', date: 'Julio 2023', verified: true },
  ];

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
       <div className="p-8 rounded-3xl bg-indigo-900 text-white flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="relative z-10">
            <h2 className="text-2xl font-black mb-2">Consolidado de Logros</h2>
            <p className="text-indigo-200 text-sm max-w-md">Obtén un resumen oficial de todas tus certificaciones y méritos acumulados en el sistema CDI.</p>
          </div>
          <Button className="relative z-10 h-14 px-10 rounded-2xl bg-white text-indigo-900 hover:bg-indigo-50 font-black uppercase tracking-widest text-xs shadow-2xl">
            Descargar Todo <Download size={20} className="ml-2" />
          </Button>
       </div>

       <div className="flex flex-col gap-4">
         {certs.map(cert => (
           <div key={cert.id} className="p-6 rounded-2xl bg-white border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-indigo-600 border border-slate-100">
                   <Award size={28} />
                </div>
                <div>
                   <h3 className="font-black text-lg text-[var(--text-primary)]">{cert.title}</h3>
                   <div className="flex items-center gap-4 mt-1">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Calendar size={12} /> {cert.date}
                      </span>
                      <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                        ID: {cert.id}
                      </span>
                   </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden md:flex flex-col items-end mr-4">
                   <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1">
                      <CheckCircle2 size={10} /> Verificado
                   </span>
                   <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Código: {cert.id.split('-').pop()}</span>
                </div>
                <Button variant="ghost" className="h-12 w-12 rounded-xl border-slate-100">
                   <Download size={18} />
                </Button>
                <Button className="h-12 px-6 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-black uppercase tracking-widest text-[10px]">
                   Compartir
                </Button>
              </div>
           </div>
         ))}
       </div>
    </div>
  );
}

// ─── TAB 4: ANALYTICS ───
function AnalyticsTab() {
  const stats = [
    { label: 'Promedio General', value: '9.4', color: 'indigo', icon: Star },
    { label: 'Entregas a Tiempo', value: '100%', color: 'emerald', icon: ClipboardCheck },
    { label: 'Proyectos Finalizados', value: '08', color: 'amber', icon: Trophy },
  ];

  return (
    <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* KPI Section */}
      <div className="grid md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <Card key={idx} className="p-8 border-none shadow-xl shadow-slate-200/50 flex items-center justify-between group overflow-hidden relative">
             <div className={cn(
               "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br",
               stat.color === 'indigo' ? "from-indigo-50/50 to-transparent" :
               stat.color === 'emerald' ? "from-emerald-50/50 to-transparent" : "from-amber-50/50 to-transparent"
             )} />
             <div className="relative z-10 flex flex-col gap-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</span>
                <span className={cn(
                  "text-4xl font-black",
                  stat.color === 'indigo' ? "text-indigo-600" :
                  stat.color === 'emerald' ? "text-emerald-600" : "text-amber-600"
                )}>{stat.value}</span>
             </div>
             <div className={cn(
                "relative z-10 w-16 h-16 rounded-3xl flex items-center justify-center transition-transform group-hover:scale-110 duration-500 shadow-lg",
                stat.color === 'indigo' ? "bg-indigo-600 text-white shadow-indigo-100" :
                stat.color === 'emerald' ? "bg-emerald-600 text-white shadow-emerald-100" : "bg-amber-500 text-white shadow-amber-100"
             )}>
                <stat.icon size={28} />
             </div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Performance Chart Placeholder */}
        <Card className="p-8 border-[var(--border-subtle)] flex flex-col gap-8">
           <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[var(--text-primary)]">Evolución de Desempeño</h3>
              <Badge variant="neutral" className="uppercase text-[9px] tracking-widest font-black">Último Año</Badge>
           </div>
           
           <div className="flex flex-col gap-6">
              {[
                { label: 'Habilidades Técnicas', val: 95 },
                { label: 'Soft Skills / Comunicación', val: 88 },
                { label: 'Gestión de Proyectos', val: 92 },
                { label: 'Innovación / Creatividad', val: 98 },
              ].map(item => (
                <div key={item.label} className="flex flex-col gap-3">
                   <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.label}</span>
                      <span className="text-sm font-black text-[var(--text-primary)]">{item.val}%</span>
                   </div>
                   <ProgressBar value={item.val} className="h-2 rounded-full" />
                </div>
              ))}
           </div>
        </Card>

        {/* Requirements Progress */}
        <Card className="p-8 border-none bg-indigo-50/30 flex flex-col gap-8">
           <h3 className="text-lg font-black text-indigo-900">Certificación Senior Innovator</h3>
           <p className="text-sm text-indigo-700 leading-relaxed">Estás a solo un paso de obtener la certificación de máximo nivel en el ecosistema CDI.</p>
           
           <div className="flex flex-col gap-4">
              {[
                { label: '3 Proyectos Finalizados', done: true },
                { label: 'Promedio mayor a 9.0', done: true },
                { label: '1 Proyecto como Líder', done: true },
                { label: 'Ponencia en Expo CDI', done: false },
              ].map((req, i) => (
                <div key={i} className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-indigo-100/50">
                   <div className={cn(
                     "w-6 h-6 rounded-lg flex items-center justify-center transition-all",
                     req.done ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-400"
                   )}>
                     <CheckCircle2 size={14} />
                   </div>
                   <span className={cn("text-xs font-bold", req.done ? "text-indigo-900" : "text-slate-400")}>{req.label}</span>
                   {req.done && <Badge variant="success" className="ml-auto text-[7px] py-0 px-1.5 h-4">OK</Badge>}
                </div>
              ))}
           </div>

           <Button className="w-full h-14 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-widest text-xs mt-4">
              Ver Plan de Carrera
           </Button>
        </Card>
      </div>

    </div>
  );
}
