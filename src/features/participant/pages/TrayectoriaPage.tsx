import { useState, useRef } from 'react';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { Button } from '../../../components/ui/Button.tsx';
import { Badge } from '../../../components/ui/Badge.tsx';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { cn } from '../../../lib/utils.ts';
import { 
  History, 
  FileCheck, 
  Download, 
  ExternalLink, 
  Search,
  ChevronRight,
  Award,
  Calendar,
  MapPin,
  ClipboardCheck,
  MessageSquare,
  CheckCircle2,
  FolderOpen,
  FileText
} from 'lucide-react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../../lib/gsapConfig.ts';
import { OptionCard } from '../../../components/ui/OptionCard.tsx';
import { MOCK_EVALUATIONS, type Evaluation } from '../../../lib/mockData.ts';
import { RubricTable } from '../../../components/projects/RubricTable.tsx';
import { SearchInput } from '../../../components/ui/SearchInput.tsx';
import { CertificatePreview } from '../../../components/ui/CertificatePreview.tsx';

const TABS = [
  { 
    id: 'grades', 
    label: 'Calificaciones', 
    icon: ClipboardCheck, 
    description: 'Puntajes y Feedback',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop'
  },
  { 
    id: 'history', 
    label: 'Historial', 
    icon: History, 
    description: 'Proyectos Pasados',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&h=300&fit=crop'
  },
  { 
    id: 'certificates', 
    label: 'Certificados', 
    icon: Award, 
    description: 'Logros y Diplomas',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&h=300&fit=crop'
  },
];

export function TrayectoriaPage() {
  const [activeTab, setActiveTab] = useState('grades');
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from('.tray-header', { opacity: 0, y: -20, duration: 0.6, ease: 'power2.out' });
    gsap.from('.tray-content', { opacity: 0, x: -20, duration: 0.5, delay: 0.2, ease: 'power2.out' });
    gsap.from('.tray-sidebar', { opacity: 0, x: 20, duration: 0.5, delay: 0.3, ease: 'power2.out' });
  }, { scope: containerRef });

  return (
    <PageWrapper className="pb-20 pt-8">
      <div ref={containerRef} className="flex flex-col lg:flex-row gap-12 items-start">
        
        {/* Main Content (Left) */}
        <div className="flex-1 min-w-0 w-full flex flex-col gap-8">
          
          {/* Header */}
          <div className="tray-header flex items-center gap-5 border-b border-slate-100 pb-6">
            <div className="flex flex-col">
              <h1 className="text-3xl sm:text-4xl font-black text-[var(--text-primary)] tracking-tight">Mi Trayectoria</h1>
              <p className="text-[var(--text-muted)] mt-1 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                <span className="w-8 h-px bg-[var(--text-primary)]" />
                Tu legado de innovación en el CDI
              </p>
            </div>
          </div>

          {/* Tab Content */}
          <div className="tray-content min-h-[600px]">
            {activeTab === 'grades' && <GradesTab />}
            {activeTab === 'history' && <HistoryTab />}
            {activeTab === 'certificates' && <CertificatesTab />}
          </div>
        </div>

        {/* Navigation Sidebar (Right) */}
        <div className="tray-sidebar w-full lg:w-[340px] shrink-0 sticky top-10 flex flex-col gap-8">

            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">Ecosistema & Avances</h2>
              <div className="w-12 h-1 bg-[var(--text-primary)] rounded-full" />
            </div>

            <div className="flex flex-col gap-6">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Seleccionar Sección</h3>
              <div className="flex flex-col gap-5">
                {TABS.map((tab) => (
                  <OptionCard
                    key={tab.id}
                    label={tab.label}
                    description={tab.description}
                    image={tab.image}
                    isActive={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                  />
                ))}
              </div>
            </div>
          </div>
      </div>
    </PageWrapper>
  );
}

// ─── TAB 1: GRADES & FEEDBACK ───
function GradesTab() {
  const [selectedEval, setSelectedEval] = useState<Evaluation | null>(null);

  if (selectedEval) {
    return (
      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-left-4 duration-500">
        <div className="flex items-center justify-between mb-4">
          <Button 
            onClick={() => setSelectedEval(null)}
            className="flex items-center justify-center text-white font-black uppercase text-[10px] tracking-[0.1em] rounded-xl px-6 h-10 shadow-lg shadow-slate-200/50"
            style={{ background: 'var(--color-button-bg)' }}
          >
            Volver a Evaluaciones
          </Button>
          <div className="flex items-center gap-3">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mentor:</span>
             <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-slate-100 shadow-sm">
                <Avatar size="sm" src={selectedEval.mentor.avatar} fallback={selectedEval.mentor.name[0]} className="w-5 h-5" />
                <span className="text-[10px] font-bold text-slate-700">{selectedEval.mentor.name}</span>
             </div>
          </div>
        </div>
        
        <RubricTable 
          milestone={selectedEval.milestone} 
          rubric={selectedEval.rubric} 
          totalScore={selectedEval.score} 
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-4">
        {MOCK_EVALUATIONS.map((ev) => (
          <Card 
            key={ev.id} 
            className="p-5 md:p-6 border-[var(--border-subtle)] hover:border-[var(--text-primary)] transition-all group overflow-hidden"
          >
            <div className="flex flex-col lg:flex-row lg:items-center gap-6">
              
              {/* Milestone Info */}
              <div className="flex flex-col min-w-[200px]">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{ev.date}</span>
                <h3 className="text-lg font-black text-[var(--text-primary)] mt-1">{ev.milestone}</h3>
              </div>

              {/* Feedback Box */}
              <div className="flex-1 p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-4 relative">
                <div className="w-8 h-8 rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                  <MessageSquare size={14} className="text-[var(--text-primary)]" />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Feedback del Mentor</span>
                  <p className="text-xs text-slate-600 leading-relaxed italic">
                    "{ev.feedback}"
                  </p>
                </div>
              </div>

              {/* Score & Meta */}
              <div className="flex items-center justify-between lg:justify-end gap-10 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-100 pt-5 lg:pt-0 lg:pl-10">
                
                {/* Score Circle */}
                <div className="flex flex-col items-center">
                  <div className="relative flex items-center justify-center">
                    <span className="text-3xl font-black text-[var(--text-primary)] tracking-tighter">{ev.score}</span>
                  </div>
                  <Badge variant="success" className="mt-1 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full">
                    {ev.status}
                  </Badge>
                </div>

                {/* Mentor & Action */}
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-2">
                    <Avatar size="sm" src={ev.mentor.avatar} fallback={ev.mentor.name[0]} className="w-6 h-6 border-2 border-white shadow-sm" />
                    <span className="text-[10px] font-bold text-slate-500">{ev.mentor.name}</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setSelectedEval(ev)}
                    className="text-[10px] font-black uppercase text-[var(--text-primary)] h-8 px-0 hover:bg-transparent group/btn"
                  >
                    Ver Rúbrica 
                    <ChevronRight size={14} className="ml-1 transition-transform group-hover/btn:translate-x-1" />
                  </Button>
                </div>

              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── TAB 2: HISTORY ───
function HistoryTab() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const projects = [
    { 
      id: 1, 
      title: 'EcoTech Smart Grid', 
      year: '2023', 
      location: 'Sede Central', 
      role: 'Líder de Proyecto', 
      convocatoria: 'Innovación Sostenible', 
      status: 'Finalizado', 
      image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&auto=format&fit=crop',
      team: [
        { name: 'Jair Román Mauricio', avatar: 'https://i.pravatar.cc/150?u=jair' },
        { name: 'Ana García', avatar: 'https://i.pravatar.cc/150?u=ana' },
        { name: 'Carlos Mendoza', avatar: 'https://i.pravatar.cc/150?u=carlos' }
      ],
      deliverables: [
        { id: 'd1', title: 'Propuesta Inicial', type: 'PDF', stage: 'Etapa 1', date: '15 Ene', score: 19.5, status: 'delivered' },
        { id: 'd2', title: 'Prototipo v1', type: 'PDF', stage: 'Etapa 1', date: '28 Feb', score: 18.0, status: 'delivered' },
        { id: 'd3', title: 'Informe Final', type: 'PDF', stage: 'Etapa 2', date: '10 Dic', score: 19.0, status: 'delivered' },
      ]
    },
    { 
      id: 2, 
      title: 'BioScan Mobile', 
      year: '2022', 
      location: 'Sede Norte', 
      role: 'Integrante', 
      convocatoria: 'Salud Digital', 
      status: 'Finalizado', 
      image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop',
      team: [
        { name: 'Jair Román Mauricio', avatar: 'https://i.pravatar.cc/150?u=jair' },
        { name: 'Sofía López', avatar: 'https://i.pravatar.cc/150?u=sofia' }
      ],
      deliverables: [
        { id: 'd4', title: 'Investigación UX', type: 'PDF', stage: 'Etapa 1', date: '12 Mar', score: 17.5, status: 'delivered' },
        { id: 'd5', title: 'Mockups Finales', type: 'IMG', stage: 'Etapa 1', date: '05 May', score: 18.5, status: 'delivered' },
      ]
    },
  ];

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.convocatoria.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (selectedProject) {
    return (
      <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-left-4 duration-500">
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={() => setSelectedProject(null)}
            className="flex items-center gap-2 text-[var(--text-primary)] font-black uppercase text-[10px] tracking-widest hover:bg-slate-100 rounded-xl px-4 h-10 shadow-lg shadow-slate-200/50"
            style={{ background: 'var(--color-button-bg)', color: 'white' }}
          >
            Volver a Proyectos
          </Button>
          
          <div className="flex -space-x-3">
             {selectedProject.team.map((m: any, i: number) => (
                <Avatar key={i} size="sm" src={m.avatar} fallback={m.name[0]} className="w-8 h-8 border-2 border-white shadow-sm hover:z-10 transition-all cursor-pointer" />
             ))}
             <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-black text-slate-400">
               +{selectedProject.team.length}
             </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4 text-[var(--color-brand-500)]">
             <FolderOpen size={24} />
             <h3 className="font-black text-2xl text-[var(--text-primary)] tracking-tight">Entregables: {selectedProject.title}</h3>
          </div>

          <Card className="p-0 border-[var(--border-subtle)] shadow-xl overflow-hidden">
             <div className="divide-y divide-slate-100">
               {selectedProject.deliverables.map((item: any) => (
                 <div key={item.id} className="p-6 flex items-center justify-between group hover:bg-slate-50/50 transition-all">
                   <div className="flex items-center gap-6">
                      <div className="w-1.5 h-14 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]" />
                      <div className="p-4 bg-slate-100 rounded-2xl text-slate-400 group-hover:text-[var(--color-brand-500)] group-hover:bg-blue-50 transition-all">
                        <FileText size={24} />
                      </div>
                      <div>
                        <h4 className="font-black text-lg text-[var(--text-primary)] mb-1">{item.title}</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2">
                          {item.type} • {item.stage} • <Calendar size={12} /> {item.date}
                        </p>
                      </div>
                   </div>

                   <div className="flex items-center gap-10">
                      <div className="flex flex-col items-center">
                         <span className="text-xl font-black text-[var(--text-primary)]">{item.score}</span>
                         <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Puntaje</span>
                      </div>
                      <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 font-black uppercase text-[9px] tracking-widest px-4 py-1.5 rounded-full">
                        Entregado
                      </Badge>
                   </div>
                 </div>
               ))}
             </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">Proyectos Anteriores</h2>
        <SearchInput 
          placeholder="Buscar por título o convocatoria..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onClear={() => setSearchQuery('')}
          containerClassName="sm:w-80"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {filteredProjects.length > 0 ? filteredProjects.map((proj) => (
          <Card key={proj.id} className="p-0 border-none shadow-2xl relative overflow-hidden group min-h-[340px] flex flex-col justify-end">
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0">
              <img 
                src={proj.image} 
                alt={proj.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020b1a] via-[#020b1a]/80 to-transparent" />
            </div>
            
            <div className="relative z-10 p-8">
              <div className="flex items-center justify-between mb-4">
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-black uppercase text-[8px] tracking-widest backdrop-blur-md">
                  {proj.status}
                </Badge>
                <span className="text-[10px] font-black text-white/50 uppercase tracking-widest">{proj.year}</span>
              </div>

              <h3 className="text-2xl font-black text-white mb-4 tracking-tight leading-tight group-hover:text-[var(--text-accent)] transition-colors duration-300">
                {proj.title}
              </h3>
              
              <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Rol</span>
                  <span className="text-sm font-bold text-white/90">{proj.role}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Convocatoria</span>
                  <span className="text-sm font-bold text-white/90">{proj.convocatoria}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-white/60 font-medium col-span-2">
                  <MapPin size={12} className="text-emerald-400" /> {proj.location}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button 
                  onClick={() => setSelectedProject(proj)}
                  className="flex-1 rounded-xl h-12 bg-white text-[var(--text-inverse)] hover:bg-slate-100 gap-2 font-black uppercase tracking-widest text-[10px] transition-all active:scale-95 shadow-lg shadow-black/20"
                >
                  <FileCheck size={16} /> Ver Entregables
                </Button>
                <Button variant="ghost" className="w-12 h-12 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-white backdrop-blur-md transition-all active:scale-95">
                  <ExternalLink size={18} />
                </Button>
              </div>
            </div>
          </Card>
        )) : (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400 gap-4">
             <div className="p-6 bg-slate-100 rounded-full">
                <Search size={48} className="opacity-20" />
             </div>
             <p className="font-bold text-sm tracking-widest uppercase">No se encontraron proyectos</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TAB 3: CERTIFICATES ───
function CertificatesTab() {
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [selectedCert, setSelectedCert] = useState<any>(null);

  const certs = [
    { 
      id: 'CDI-2024-001', 
      title: 'Líder de Proyecto Innovación Tecnológica', 
      date: 'Marzo 2024', 
      verified: true, 
      code: '001',
      image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&auto=format&fit=crop'
    },
    { 
      id: 'CDI-2023-042', 
      title: 'Participación Destacada  Agrotech', 
      date: 'Octubre 2023', 
      verified: true, 
      code: '042',
      image: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=800&auto=format&fit=crop'
    },
    { 
      id: 'CDI-2023-015', 
      title: 'Certificación en Diseño de Prototipos', 
      date: 'Julio 2023', 
      verified: true, 
      code: '015',
      image: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=800&auto=format&fit=crop'
    },
  ];

  const handleDownloadAll = () => {
    setDownloadingAll(true);
    setTimeout(() => setDownloadingAll(false), 2000);
  };

  const handleDownloadSingle = (id: string) => {
    setDownloadingId(id);
    setTimeout(() => setDownloadingId(null), 1500);
  };

  if (selectedCert) {
    return (
      <CertificatePreview 
        cert={selectedCert}
        userName="Jair Román Mauricio" // Esto podría venir de un contexto de usuario
        onClose={() => setSelectedCert(null)}
        onDownload={handleDownloadSingle}
        downloadingId={downloadingId}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
       <div className="p-8 rounded-[2rem] bg-slate-900 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative overflow-hidden shadow-2xl border border-slate-800">
          {/* Decorative Glows */}
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-blue-500/20 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-black mb-3 text-white tracking-tight leading-tight">Consolidado de Logros</h2>
            <p className="text-slate-300 text-sm max-w-lg font-medium leading-relaxed">Obtén un resumen oficial de todas tus certificaciones y méritos acumulados en el sistema CDI.</p>
          </div>

          <Button 
            onClick={handleDownloadAll}
            disabled={downloadingAll}
            className={cn(
              "relative z-10 h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all duration-300 active:scale-95 shadow-xl border-none",
              downloadingAll 
                ? "bg-emerald-500 text-[var(--text-inverse)]" 
                : "bg-slate-800 text-[var(--text-inverse)] hover:bg-slate-700"
            )}
          >
            {downloadingAll ? (
              <span className="flex items-center gap-3">
                 <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                 Procesando...
              </span>
            ) : (
              <span className="flex items-center gap-2">Descargar Todo <Download size={18} /></span>
            )}
          </Button>
       </div>

       <div className="grid grid-cols-1 gap-6">
         {certs.map(cert => (
           <Card 
             key={cert.id} 
             onClick={() => setSelectedCert(cert)}
             className="group p-0 rounded-[1.5rem] bg-white border-none shadow-lg hover:shadow-xl transition-all duration-500 flex flex-col md:flex-row md:h-[180px] overflow-hidden cursor-pointer"
           >
              {/* Image Section */}
              <div className="relative w-full md:w-64 h-48 md:h-full shrink-0 overflow-hidden">
                <img src={cert.image} alt={cert.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-transparent" />
              </div>

              {/* Content Section */}
              <div className="flex-1 p-6 md:p-8 flex flex-col xl:flex-row xl:items-center justify-between gap-6 min-w-0">
                <div className="flex flex-col gap-2 min-w-0">
                  <h3 className="font-black text-lg text-slate-900 leading-tight tracking-tight group-hover:text-cyan-600 transition-colors">
                    {cert.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                    <span className="flex items-center gap-1.5"><Calendar size={14} className="text-cyan-500" /> {cert.date}</span>
                    <span className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 rounded-lg">ID: {cert.id}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 shrink-0 border-t xl:border-t-0 xl:border-l border-slate-100 pt-6 xl:pt-0 xl:pl-8">
                  <div className="flex flex-col sm:items-end gap-1">
                    <div className="flex items-center gap-1.5 text-emerald-600 font-black text-[9px] uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                       <CheckCircle2 size={12} /> Verificado
                    </div>
                    <span className="text-[9px] font-black text-slate-400 sm:mr-2">COD: {cert.code}</span>
                  </div>
                  <Button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadSingle(cert.id);
                    }}
                    disabled={downloadingId === cert.id}
                    className={cn(
                      "h-12 px-6 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-md transition-all duration-300 active:scale-95 border-none w-full sm:w-auto",
                      downloadingId === cert.id 
                        ? "bg-emerald-500 text-white" 
                        : "bg-slate-900 text-white hover:bg-slate-800"
                    )}
                  >
                    {downloadingId === cert.id ? (
                      <span className="flex items-center justify-center gap-2">
                         <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                         ...
                      </span>
                    ) : 'Descargar'}
                  </Button>
                </div>
              </div>
           </Card>
         ))}
       </div>
    </div>
  );
}

// ─── TAB 4: ANALYTICS ───
