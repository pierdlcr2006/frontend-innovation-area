import { useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { 
  ChevronRight, 
  User, 
  Clock, 
  FileUp, 
  MessageSquare, 
  CheckCircle2, 
  Trash2,
  Plus,
  BookOpen
} from 'lucide-react';

import { Button } from '../../../components/ui/Button.tsx';
import { ContextSidebarSection } from '../../../components/ui/ContextSidebar.tsx';
import { ProjectSelectionCard } from '../../../components/ui/ProjectSelectionCard.tsx';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { Modal, ModalContent, ModalHeader, ModalTitle } from '../../../components/ui/Modal.tsx';
import { Input } from '../../../components/ui/Input.tsx';
import { Badge } from '../../../components/ui/Badge.tsx';
import { Breadcrumbs } from '../../../components/ui/Breadcrumbs.tsx';
import { MOCK_MY_TEAM_PROJECTS, MOCK_TEAM_MEMBERS, type TeamMember } from '../../../lib/mockData.ts';
import { cn } from '../../../lib/utils.ts';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../../lib/gsapConfig.ts';

/**
 * BitacoraPage — Interfaz de seguimiento de actividades por integrante
 */

// Mock de acciones para el registro (Timeline)
const MOCK_AUDIT_LOGS = [
  { id: 'l1', action: 'Subió un entregable', description: 'Documento de especificaciones técnicas v2.pdf', date: 'Hoy, 10:30 AM', icon: FileUp, color: 'text-[var(--color-info)]', bg: 'bg-[var(--color-info-bg)]' },
  { id: 'l2', action: 'Completó un hito', description: 'Fase de Análisis de Requerimientos', date: 'Ayer, 16:45 PM', icon: CheckCircle2, color: 'text-[var(--color-success)]', bg: 'bg-[var(--color-success-bg)]' },
  { id: 'l3', action: 'Dejó un comentario', description: 'Revisión del diseño preliminar en Figma', date: 'Ayer, 09:15 AM', icon: MessageSquare, color: 'text-[var(--color-warning)]', bg: 'bg-[var(--color-warning-bg)]' },
  { id: 'l4', action: 'Actualizó estado', description: 'Cambió estado del proyecto a "En revisión"', date: '12 Abr, 11:20 AM', icon: Clock, color: 'text-[var(--color-brand-500)]', bg: 'bg-[var(--color-brand-100)]' },
];

export interface Bitacora {
  id: string;
  name: string;
  status: 'active' | 'closed';
  closedAt?: string;
  logs: any[]; // Changed to support per-bitacora logs
}

export function BitacoraPage() {
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [selectedBitacora, setSelectedBitacora] = useState<Bitacora | null>(null);
  const [showRightSidebar] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBitacoraName, setNewBitacoraName] = useState('');

  // State for bitacoras per member (Mocked)
  // Now keyed by [projectId][memberId]
  const [memberBitacoras, setMemberBitacoras] = useState<Record<string, Record<string, Bitacora[]>>>({
    'tp1': {
      'u1': [{ id: 'b1', name: 'Bitácora Inicial - Sostenibilidad', status: 'closed', closedAt: '25 Abr 2026', logs: MOCK_AUDIT_LOGS }],
      'u2': [{ id: 'b2', name: 'Bitácora Desarrollo', status: 'active', logs: MOCK_AUDIT_LOGS }],
    },
    'tp2': {
      'u1': [{ id: 'b3', name: 'Bitácora Salud Digital', status: 'active', logs: MOCK_AUDIT_LOGS }],
      'u4': [{ id: 'b4', name: 'Bitácora Investigación', status: 'active', logs: MOCK_AUDIT_LOGS }],
    }
  });

  const [currentProjectMembers, setCurrentProjectMembers] = useState<TeamMember[]>([]);

  // En un caso real, esto vendría del store de autenticación
  const isCurrentUserLeader = true; 



  // GSAP Animation for Timeline and Cards
  useGSAP(() => {
    // Member cards animation
    if (selectedProjectId && !selectedMember) {
      gsap.fromTo('.member-card',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out', clearProps: 'all' }
      );
    }

    // Bitacora choice cards
    if (selectedMember && !selectedBitacora) {
      gsap.fromTo('.bitacora-card',
        { opacity: 0, x: 20 },
        { opacity: 1, x: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out', clearProps: 'all' }
      );
    }

    // Timeline entries
    if (selectedBitacora) {
      gsap.fromTo('.log-entry', 
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, duration: 0.4, stagger: 0.1, ease: 'power2.out', clearProps: 'all' }
      );
    }
  }, { dependencies: [selectedMember, selectedProjectId, selectedBitacora] });

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setSelectedMember(null);
    setSelectedBitacora(null);
    
    // Simulate changing members based on project
    if (id === 'tp1') {
      setCurrentProjectMembers(MOCK_TEAM_MEMBERS.filter(m => ['u1', 'u2', 'u3'].includes(m.id)));
    } else if (id === 'tp2') {
      setCurrentProjectMembers(MOCK_TEAM_MEMBERS.filter(m => ['u1', 'u4'].includes(m.id)));
    } else {
      setCurrentProjectMembers(MOCK_TEAM_MEMBERS.filter(m => m.id === 'u1'));
    }
  };

  const handleCreateBitacora = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !newBitacoraName.trim()) return;

    const newBitacora: Bitacora = {
      id: `b-${Date.now()}`,
      name: newBitacoraName,
      status: 'active',
      logs: [] // Nueva bitácora se crea vacía por defecto
    };

    setMemberBitacoras(prev => {
      const projectCtx = prev[selectedProjectId!] || {};
      const current = projectCtx[selectedMember.id] || [];
      
      const updated = current.map(b => b.status === 'active' ? { ...b, status: 'closed', closedAt: 'Hoy' } : b);
      return {
        ...prev,
        [selectedProjectId!]: {
          ...projectCtx,
          [selectedMember.id]: [newBitacora, ...updated as Bitacora[]]
        }
      };
    });

    setIsModalOpen(false);
    setNewBitacoraName('');
  };

  const handleDeleteBitacora = () => {
    if (!selectedMember || !selectedBitacora || !selectedProjectId) return;

    setMemberBitacoras(prev => {
      const projectCtx = prev[selectedProjectId] || {};
      const current = projectCtx[selectedMember.id] || [];
      return {
        ...prev,
        [selectedProjectId]: {
          ...projectCtx,
          [selectedMember.id]: current.filter(b => b.id !== selectedBitacora.id)
        }
      };
    });

    setSelectedBitacora(null);
  };

  const currentMemberBitacoras = (selectedMember && selectedProjectId) 
    ? (memberBitacoras[selectedProjectId]?.[selectedMember.id] || []) 
    : [];

  return (
    <div className="flex h-[calc(100dvh-64px)] overflow-hidden bg-white">
      
      {/* ─── MAIN AREA: Bitacora Content ─── */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50/30">
        
        {/* Header con estilo PageWrapper */}
        <header className="px-8 py-10 bg-white">
          <div className="flex flex-col gap-4">
            <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Bitácoras de Auditoría
            </h1>
            
            <Breadcrumbs 
              items={[
                { 
                  label: 'Miembros del Equipo', 
                  active: !selectedMember,
                  href: '#',
                },
                ...(selectedMember ? [{ 
                  label: selectedMember.name, 
                  active: !selectedBitacora,
                  href: '#',
                }] : []),
                ...(selectedBitacora ? [{ 
                  label: selectedBitacora.name, 
                  active: true 
                }] : [])
              ].map((item, i) => ({
                ...item,
                onClick: (e: React.MouseEvent) => {
                  e.preventDefault();
                  if (i === 0) { setSelectedMember(null); setSelectedBitacora(null); }
                  if (i === 1 && selectedBitacora) { setSelectedBitacora(null); }
                }
              })) as any} 
            />
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar-minimal">
          
          {!selectedProjectId ? (
            
            /* EMPTY STATE: No project selected */
            <div className="h-full flex flex-col items-center justify-center text-center gap-6 max-w-sm mx-auto">
              <div className="w-24 h-24 rounded-[32px] bg-[var(--surface-primary)] shadow-2xl shadow-[var(--shadow-subtle)] flex items-center justify-center text-[var(--text-primary)] border border-[var(--border-subtle)] relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-brand-50)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <BookOpen size={44} strokeWidth={1.5} className="relative" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight">Selecciona un proyecto</h3>
                <p className="text-sm font-medium text-[var(--text-muted)] leading-relaxed">
                  Para ver las bitácoras y registros de actividad de tu equipo, primero elige un proyecto en el panel lateral.
                </p>
              </div>
            </div>

          ) : !selectedMember ? (
            
            /* VIEW 1: Team Members Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-2 pb-10">
              {currentProjectMembers.map((member) => (
                <div 
                  key={member.id}
                  onClick={() => setSelectedMember(member)}
                  className="member-card bg-white border border-slate-100 rounded-[32px] p-6 hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group flex flex-col items-center text-center gap-5 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-[var(--text-primary)] opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="relative">
                    <Avatar src={member.avatar} fallback={member.name.substring(0, 2)} className="w-24 h-24 shadow-xl ring-4 ring-white" />
                    {member.isLeader && (
                      <div className="absolute -bottom-2 -right-2 bg-[var(--color-warning)] text-white p-1.5 rounded-full shadow-lg" title="Líder">
                        <User size={14} strokeWidth={3} />
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight line-clamp-1">{member.name}</h3>
                    <p className="text-sm font-medium text-[var(--text-muted)]">{member.role}</p>
                  </div>

                  <div className="w-full pt-6 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[11px] font-black tracking-widest uppercase text-[var(--text-primary)] group-hover:translate-x-1 transition-transform">Ver registro</span>
                    <ChevronRight size={16} className="text-slate-300 group-hover:text-[var(--text-primary)] transition-all group-hover:translate-x-1" />
                  </div>
                </div>
              ))}
            </div>

          ) : !selectedBitacora ? (

            /* VIEW 2: Bitacora Selection */
            <div className="max-w-4xl mx-auto flex flex-col gap-6 pb-10 px-2">
              <div className="flex items-center justify-between mb-2">
                <div className="flex flex-col">
                  <h2 className="text-xl font-black text-[var(--text-primary)] tracking-tight">Historial de Bitácoras</h2>
                  <p className="text-sm font-medium text-slate-400">Selecciona una bitácora para revisar el registro de actividades.</p>
                </div>
                {isCurrentUserLeader && (
                  <Button 
                    onClick={() => setIsModalOpen(true)}
                    className="rounded-2xl h-11 px-6 gap-2"
                  >
                    <Plus size={18} /> Nueva Bitácora
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentMemberBitacoras.map((b) => (
                  <div 
                    key={b.id}
                    onClick={() => setSelectedBitacora(b)}
                    className="bitacora-card group bg-white border border-slate-100 p-6 rounded-[24px] hover:shadow-xl transition-all cursor-pointer flex flex-col gap-4 relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between">
                      <div className={cn(
                        "p-3 rounded-2xl", 
                        b.status === 'active' ? "bg-[var(--color-info-bg)] text-[var(--color-info)]" : "bg-[var(--surface-subtle)] text-[var(--text-muted)]"
                      )}>
                        <BookOpen size={24} />
                      </div>
                      {b.status === 'closed' && (
                        <Badge variant="neutral" size="sm">Cerrada: {b.closedAt}</Badge>
                      )}
                      {b.status === 'active' && (
                        <Badge variant="info" size="sm">En Curso</Badge>
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1 group-hover:text-[var(--text-hover)] transition-colors">{b.name}</h3>
                      <p className="text-sm text-[var(--text-muted)] font-medium">
                        {b.status === 'active' ? 'Registrando actividad actual...' : 'Historial de acciones registradas'}
                      </p>
                    </div>
                  </div>
                ))}
                
                {currentMemberBitacoras.length === 0 && (
                  <div className="col-span-full py-20 bg-slate-50/50 rounded-[32px] border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-slate-200 shadow-sm"><BookOpen size={32} /></div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-[var(--text-primary)]">Sin bitácoras activas</h4>
                      <p className="text-sm text-slate-400 max-w-xs">Este miembro aún no tiene bitácoras registradas. Crea una para comenzar el seguimiento.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

          ) : (

            /* VIEW 3: Member Audit Log (Timeline) */
            <div className="max-w-4xl mx-auto flex flex-col gap-8 pb-10">
              
              {/* Member Profile Header */}
              <div className="bg-white rounded-[32px] p-6 sm:p-8 border border-slate-100 shadow-xl shadow-slate-100/50 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <Avatar src={selectedMember.avatar} fallback={selectedMember.name.substring(0, 2)} className="w-16 h-16 shadow-md" />
                  <div>
                    <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">{selectedMember.name}</h2>
                    <p className="text-sm font-medium text-slate-400">{selectedMember.role} <span className="mx-2">·</span> {selectedMember.email}</p>
                  </div>
                </div>
                
                {isCurrentUserLeader && (
                  <div className="flex items-center gap-3">
                    <Button 
                      variant="danger" 
                      size="sm" 
                      className="rounded-2xl h-10 px-5 gap-2"
                      onClick={handleDeleteBitacora}
                    >
                      <Trash2 size={16} /> Eliminar
                    </Button>
                  </div>
                )}
              </div>

              {/* Timeline Container */}
              <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-10 shadow-sm relative">
                {/* Vertical Line */}
                <div className="absolute left-[39px] sm:left-[59px] top-10 bottom-10 w-0.5 bg-slate-100" />

                <div className="flex flex-col gap-8 relative z-10">
                  {selectedBitacora.logs.map((log) => (
                    <div key={log.id} className="log-entry flex items-start gap-4 sm:gap-6 group">
                      
                      {/* Icon Node */}
                      <div className={cn("w-10 h-10 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ring-4 ring-white transition-transform group-hover:scale-110", log.bg, log.color)}>
                        <log.icon size={18} strokeWidth={2.5} />
                      </div>

                      {/* Content Card */}
                      <div className="flex-1 bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                          <h4 className="font-bold text-[var(--text-primary)]">{log.action}</h4>
                          <span className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-1.5">
                            <Clock size={12} /> {log.date}
                          </span>
                        </div>
                        <p className="text-sm text-[var(--text-muted)] font-medium leading-relaxed">{log.description}</p>
                      </div>

                    </div>
                  ))}
                  
                  {selectedBitacora.logs.length === 0 && (
                    <div className="py-20 flex flex-col items-center justify-center text-center gap-4">
                      <div className="w-20 h-20 rounded-[24px] bg-slate-50 flex items-center justify-center text-slate-300">
                        <BookOpen size={40} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-[var(--text-primary)]">Bitácora Vacía</h4>
                        <p className="text-sm text-[var(--text-muted)] max-w-xs">No se han registrado acciones aún en esta bitácora.</p>
                      </div>
                    </div>
                  )}
                  
                  {selectedBitacora.logs.length > 0 && (
                    /* Final node indicating end of log */
                    <div className="log-entry flex items-center gap-4 sm:gap-6 mt-2">
                      <div className="w-10 h-10 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 bg-slate-100 text-slate-400 ring-4 ring-white">
                        <div className="w-2 h-2 rounded-full bg-slate-300" />
                      </div>
                      <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">Inicio del registro</span>
                    </div>
                  )}

                </div>
              </div>

            </div>
          )}
        </div>
      </main>

      {/* ─── RIGHT SIDEBAR ─── */}
      <aside className={cn("w-[280px] lg:w-[320px] bg-white border-l border-slate-100 flex flex-col transition-all", isMobile && !showRightSidebar ? "hidden" : "flex")}>
        <div className="flex-1 p-6 overflow-y-auto custom-scrollbar-minimal bg-slate-50/50">
          <ContextSidebarSection title="PROYECTOS ACTIVOS">
            <div className="flex flex-col gap-2">
              {MOCK_MY_TEAM_PROJECTS.map((project) => (
                <ProjectSelectionCard
                  key={project.id}
                  project={project}
                  isActive={selectedProjectId === project.id}
                  onClick={() => handleSelectProject(project.id)}
                  className="h-20"
                />
              ))}
            </div>
          </ContextSidebarSection>
        </div>
      </aside>

      {/* ─── MODAL: Nueva Bitácora ─── */}
      <Modal open={isModalOpen} onOpenChange={setIsModalOpen}>
        <ModalContent className="sm:max-w-md">
          <ModalHeader>
            <ModalTitle>Crear Nueva Bitácora</ModalTitle>
          </ModalHeader>
          <form onSubmit={handleCreateBitacora} className="space-y-6 mt-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-[var(--text-primary)]">Nombre de la bitácora</label>
              <Input 
                autoFocus
                placeholder="Ej. Bitácora Mayo 2026 - Desarrollo"
                value={newBitacoraName}
                onChange={(e) => setNewBitacoraName(e.target.value)}
                className="rounded-2xl h-12"
              />
              <p className="text-xs text-slate-400 font-medium italic">
                Al crear una nueva bitácora, la anterior se marcará como cerrada automáticamente.
              </p>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="rounded-2xl font-bold">
                Cancelar
              </Button>
              <Button type="submit" disabled={!newBitacoraName.trim()} className="rounded-2xl px-8">
                Crear Bitácora
              </Button>
            </div>
          </form>
        </ModalContent>
      </Modal>

    </div>
  );
}
