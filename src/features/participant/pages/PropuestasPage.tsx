import { useState, useRef } from 'react';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { Button } from '../../../components/ui/Button.tsx';
import { Input } from '../../../components/ui/Input.tsx';
import { Textarea } from '../../../components/ui/Textarea.tsx';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { Badge } from '../../../components/ui/Badge.tsx';
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '../../../components/ui/Modal.tsx';
import { DocumentSheet } from '../../../components/ui/DocumentSheet.tsx';
import { cn } from '../../../lib/utils.ts';
import { 
  Lightbulb, 
  Users, 
  CheckCircle2, 
  Send, 
  Clock, 
  AlertCircle, 
  Video, 
  Plus, 
  ShieldCheck, 
  ArrowRight,
  Save,
  Trash2,
  UserPlus
} from 'lucide-react';
import { gsap } from '../../../lib/gsapConfig.ts';
import { useGSAP } from '@gsap/react';

// Mock types for the proposal
interface Proposal {
  id: string;
  status: 'draft' | 'submitted' | 'reviewing' | 'assigned' | 'rejected';
  sections: {
    problem: string;
    solution: string;
    target: string;
    valueProp: string;
  };
  team: {
    leaderId: string;
    members: Array<{ id: string; name: string; avatar?: string; status: 'accepted' | 'pending' }>;
  };
  videoLink: string;
  requirements: Array<{ id: string; label: string; completed: boolean }>;
  observations?: string;
}

export function PropuestasPage() {
  const [proposal, setProposal] = useState<Proposal>({
    id: 'prop-001',
    status: 'draft',
    sections: {
      problem: '',
      solution: '',
      target: '',
      valueProp: ''
    },
    team: {
      leaderId: 'me',
      members: [
        { id: 'me', name: 'Jair Román', status: 'accepted' }
      ]
    },
    videoLink: '',
    requirements: [
      { id: 'req-1', label: 'Mínimo 3 integrantes', completed: false },
      { id: 'req-2', label: 'Propuesta de valor detallada', completed: false },
      { id: 'req-3', label: 'Público objetivo definido', completed: false },
      { id: 'req-4', label: 'Link de Video Pitch cargado', completed: false }
    ]
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isCommitmentOpen, setIsCommitmentOpen] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // GSAP Animations
  useGSAP(() => {
    const tl = gsap.timeline();
    tl.from('.prop-content', { opacity: 0, y: 30, duration: 0.7, ease: 'power3.out' })
      .from('.prop-sidebar', { opacity: 0, x: 20, duration: 0.7, ease: 'power3.out' }, '-=0.5');
  }, { scope: containerRef });

  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{ id: string; name: string; avatar: string }>>([]);

  const MOCK_USERS = [
    { id: 'u1', name: 'Ana García', avatar: 'https://i.pravatar.cc/150?u=ana' },
    { id: 'u2', name: 'Luis Torres', avatar: 'https://i.pravatar.cc/150?u=luis' },
    { id: 'u3', name: 'Elena Paz', avatar: 'https://i.pravatar.cc/150?u=elena' },
    { id: 'u4', name: 'Carlos Mendoza', avatar: 'https://i.pravatar.cc/150?u=carlos' },
    { id: 'u5', name: 'Sofia Ruiz', avatar: 'https://i.pravatar.cc/150?u=sofia' },
  ];

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    if (term.length > 1) {
      const filtered = MOCK_USERS.filter(u => 
        u.name.toLowerCase().includes(term.toLowerCase()) && 
        !proposal.team.members.some(m => m.id === u.id)
      );
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  };

  const addMember = (user: { id: string; name: string; avatar: string }) => {
    if (!proposal.team.members.some(m => m.id === user.id)) {
      setProposal({
        ...proposal,
        team: {
          ...proposal.team,
          members: [...proposal.team.members, { ...user, status: 'accepted' }]
        }
      });
      setSearchTerm('');
      setSearchResults([]);
    }
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      console.log('Autoguardado completado.', proposal);
    }, 2000);
  };

  const handleSend = () => {
    setProposal({ ...proposal, status: 'submitted' });
    setIsCommitmentOpen(false);
  };

  // Auto-update requirements completion
  const updatedRequirements = proposal.requirements.map(req => {
    if (req.id === 'req-1') return { ...req, completed: proposal.team.members.length >= 3 };
    if (req.id === 'req-2') return { ...req, completed: proposal.sections.valueProp.length > 20 };
    if (req.id === 'req-3') return { ...req, completed: proposal.sections.target.length > 20 };
    if (req.id === 'req-4') return { ...req, completed: !!proposal.videoLink };
    return req;
  });

  if (proposal.status !== 'draft') {
    return <PostSubmissionDashboard proposal={proposal} />;
  }

  return (
    <PageWrapper 
      title="Nueva Propuesta"
      subtitle="Estructura tu idea innovadora y prepárala para la validación"
      titleIcon={<Lightbulb size={28} />}
      breadcrumbs={[
        { label: 'INICIO', href: '/dashboard' },
        { label: 'Nueva Propuesta', active: true }
      ]}
      action={
        <div className="flex items-center gap-3">
          <div className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300",
            isSaving 
              ? "bg-amber-50 text-amber-600 border border-amber-100" 
              : "bg-emerald-50 text-emerald-600 border border-emerald-100"
          )}>
            <div className={cn(
              "w-2 h-2 rounded-full",
              isSaving ? "bg-amber-500 animate-spin border-t-transparent border-2" : "bg-emerald-500 animate-pulse"
            )} />
            {isSaving ? 'Guardando...' : 'Borrador guardado'}
          </div>
          <Button 
            variant="primary" 
            onClick={handleSave} 
            disabled={isSaving}
            className="gap-2 h-10 px-6 rounded-xl shadow-lg shadow-blue-200/50"
          >
            <Save size={16} className={cn(isSaving && "animate-bounce")} />
            {isSaving ? 'Guardando' : 'Guardar'}
          </Button>
        </div>
      }
      className="pb-20"
    >
      <div ref={containerRef}>
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8">
          {/* Main Editor Area */}
          <div className="prop-content lg:col-span-8 flex flex-col gap-8">
            <DocumentSheet 
              title={proposal.sections.problem ? "Propuesta de Innovación" : "Borrador de Propuesta"}
              subtitle="Estructura de la Idea Innovadora"
              metadata={[
                { label: 'Autor Principal', value: 'Jair Román' },
                { label: 'Estado', value: 'BORRADOR' },
                { label: 'Versión', value: '1.0' },
                { label: 'Fecha', value: new Date().toLocaleDateString('es-ES') }
              ]}
              paperClassName="p-12 space-y-16"
              className="shadow-none border border-slate-100"
              sections={[
                {
                  id: 'problem',
                  title: 'El Problema',
                  content: (
                    <Textarea 
                      placeholder="Describe claramente la necesidad o dolor que identificaste..."
                      value={proposal.sections.problem}
                      onChange={(e) => setProposal({ ...proposal, sections: { ...proposal.sections, problem: e.target.value }})}
                      className="min-h-[140px] bg-slate-50/30 border-slate-200 focus:bg-white transition-all text-sm leading-relaxed"
                    />
                  )
                },
                {
                  id: 'solution',
                  title: 'La Solución',
                  content: (
                    <Textarea 
                      placeholder="¿Cómo tu idea resuelve el problema de forma innovadora?"
                      value={proposal.sections.solution}
                      onChange={(e) => setProposal({ ...proposal, sections: { ...proposal.sections, solution: e.target.value }})}
                      className="min-h-[140px] bg-slate-50/30 border-slate-200 focus:bg-white transition-all text-sm leading-relaxed"
                    />
                  )
                },
                {
                  id: 'target-value',
                  title: 'Validación Inicial',
                  content: (
                    <div className="flex flex-col gap-8">
                      <div className="flex flex-col gap-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Público Objetivo</label>
                        <Textarea 
                          placeholder="¿Quiénes se beneficiarán?"
                          value={proposal.sections.target}
                          onChange={(e) => setProposal({ ...proposal, sections: { ...proposal.sections, target: e.target.value }})}
                          className="min-h-[120px] bg-slate-50/30 border-slate-200 focus:bg-white transition-all text-xs leading-relaxed"
                        />
                      </div>
                      <div className="flex flex-col gap-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Propuesta de Valor</label>
                        <Textarea 
                          placeholder="¿Qué te hace diferente?"
                          value={proposal.sections.valueProp}
                          onChange={(e) => setProposal({ ...proposal, sections: { ...proposal.sections, valueProp: e.target.value }})}
                          className="min-h-[120px] bg-slate-50/30 border-slate-200 focus:bg-white transition-all text-xs leading-relaxed"
                        />
                      </div>
                    </div>
                  )
                },
                {
                  id: 'team',
                  title: 'Célula de Trabajo',
                  className: 'pt-12 border-t border-[var(--border-subtle)]',
                  content: (
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="flex flex-col gap-4">
                        <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest ml-1">Buscar Integrantes</label>
                        <div className="relative group/search">
                          <Input 
                            placeholder="Nombre o correo..." 
                            className="pr-12 bg-[var(--surface-subtle)]" 
                            value={searchTerm}
                            onChange={(e) => handleSearch(e.target.value)}
                          />
                          <Button type="button" variant="ghost" size="sm" className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 p-0 rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] flex items-center justify-center hover:bg-[var(--color-brand-100)]">
                            <UserPlus size={16} />
                          </Button>

                          {/* Search Results Dropdown */}
                          {searchTerm.length > 1 && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--surface-base)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] shadow-[var(--shadow-elevated)] z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                              {searchResults.length > 0 ? (
                                searchResults.map(user => (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    key={user.id}
                                    onClick={() => addMember(user)}
                                    className="w-full h-auto justify-start rounded-none flex items-center gap-3 p-3 hover:bg-[var(--surface-subtle)] transition-colors border-b border-[var(--border-subtle)] last:border-none normal-case tracking-normal"
                                  >
                                    <Avatar src={user.avatar} fallback={user.name[0]} size="sm" />
                                    <span className="text-sm font-medium text-[var(--text-secondary)]">{user.name}</span>
                                    <Plus size={14} className="ml-auto text-[var(--text-muted)]" />
                                  </Button>
                                ))
                              ) : (
                                <div className="p-4 text-center">
                                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">No se encontró este usuario</p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Miembros Oficiales</label>
                        <div className="flex flex-col gap-3">
                          {proposal.team.members.map(member => (
                            <div key={member.id} className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 shadow-sm bg-white animate-in zoom-in-95 duration-300">
                              <div className="flex items-center gap-3">
                                <Avatar src={member.avatar || (member.id === 'me' ? 'https://i.pravatar.cc/150?u=me' : undefined)} fallback={member.name[0]} size="sm" />
                                <div className="flex flex-col">
                                  <span className="text-xs font-bold">{member.name}</span>
                                  <div className="flex items-center gap-1.5">
                                    <Badge variant={member.id === proposal.team.leaderId ? 'default' : 'neutral'} className="text-[8px] py-0 px-1.5 h-4">
                                      {member.id === proposal.team.leaderId ? 'Líder' : 'Co-autor'}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                              {member.id !== 'me' && (
                                <Button 
                                  variant="ghost"
                                  className="text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg p-1.5 h-auto w-auto transition-colors border-none"
                                  onClick={() => setProposal({
                                    ...proposal,
                                    team: {
                                      ...proposal.team,
                                      members: proposal.team.members.filter(m => m.id !== member.id)
                                    }
                                  })}
                                >
                                  <Trash2 size={14} />
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )
                },
                {
                  id: 'validation',
                  title: 'Herramientas de Validación',
                  className: 'pt-12 border-t border-slate-50',
                  content: (
                    <div className="flex flex-col gap-8">
                      <section className="p-6 rounded-3xl bg-[var(--color-brand-50)] border border-[var(--color-brand-100)]">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-200)] flex items-center justify-center var(--text-primary)">
                            <Video size={20} />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-[var(--text-primary)]">Pitch Video</h4>
                            <p className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-wider">Cargar Enlace Externo</p>
                          </div>
                        </div>
                        <Input 
                          placeholder="https://youtube.com/watch?v=..." 
                          value={proposal.videoLink}
                          onChange={(e) => setProposal({ ...proposal, videoLink: e.target.value })}
                          className="bg-white text-sm"
                        />
                      </section>

                      <section className="p-6 rounded-3xl bg-slate-50 border border-slate-100">
                        <h4 className="font-bold text-sm text-[var(--text-primary)] mb-4 flex items-center gap-2">
                          Checklist de Cumplimiento
                        </h4>
                        <div className="grid sm:grid-cols-2 gap-4">
                          {updatedRequirements.map(req => (
                            <div key={req.id} className="flex items-center gap-3">
                              <div className={cn(
                                "w-4 h-4 rounded flex items-center justify-center transition-all duration-300",
                                req.completed ? "bg-emerald-500 text-white scale-110" : "border-2 border-slate-200 bg-white"
                              )}>
                                {req.completed && <CheckCircle2 size={12} />}
                              </div>
                              <span className={cn("text-[11px] font-bold transition-colors", req.completed ? "text-[var(--text-primary)]" : "text-slate-400")}>
                                {req.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>
                  )
                }
              ]}
              footer={
                <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                   <div className="flex items-start gap-4 p-4 rounded-2xl bg-amber-50/50 border border-amber-100/50 max-w-sm">
                      <p className="text-[10px] text-amber-800 leading-relaxed font-medium">
                        Al enviar este documento, declaras que la información es veraz y original. Una vez enviado, el documento quedará bajo custodia del CDI para su evaluación.
                      </p>
                   </div>
                   <Button 
                    className="gap-3 h-14 px-12 rounded-2xl shadow-2xl shadow-blue-200/50 text-sm font-black uppercase tracking-widest active:scale-95 transition-all" 
                    disabled={!proposal.videoLink}
                    onClick={() => setIsCommitmentOpen(true)}
                  >
                    <Send size={20} />
                    Enviar Propuesta
                  </Button>
                </div>
              }
            />
          </div>

          {/* Sidebar Area: Global Actions & Summary */}
          <aside className="prop-sidebar lg:col-span-4 flex flex-col gap-6">
            <Card className="p-6 border-[var(--border-subtle)] shadow-sm sticky top-24">
              <h4 className="text-[10px] font-black var(--text-primary) uppercase tracking-widest mb-6">RESUMEN DE PROGRESO</h4>
              
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Estructura</span>
                    <span className="var(--color-brand-200)">75%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-300 rounded-full overflow-hidden">
                    <div className="h-full bg-gray-600 w-3/4" />
                  </div>
                </div>

                <div className="flex flex-col gap-4 py-6 border-y border-slate-50">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Integrantes</span>
                    <div className="flex -space-x-2">
                      <Avatar fallback="J" size="xs" className="ring-2 ring-white" />
                      <div className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[8px] font-bold">+2</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Último cambio</span>
                    <span className="font-medium text-[var(--text-primary)]">Hoy, 11:42 AM</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 flex gap-3">
                    <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] font-bold text-amber-900 leading-tight">Acción requerida</p>
                      <p className="text-[10px] text-amber-700 mt-1">Debes invitar al menos a 2 compañeros más para cumplir con las bases.</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </aside>
        </div>
      </div>

      {/* Commitment Modal */}
      <Modal open={isCommitmentOpen} onOpenChange={setIsCommitmentOpen}>
        <ModalContent className="max-w-md">
          <ModalHeader>
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <ShieldCheck size={24} />
            </div>
            <ModalTitle>Firma de Compromiso Digital</ModalTitle>
            <ModalDescription>Antes de enviar, confirma la autoría de tu propuesta.</ModalDescription>
          </ModalHeader>

          <div className="py-6 flex flex-col gap-6">
            <div 
              className="flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all"
              style={{ borderColor: isAccepted ? 'var(--color-brand-500)' : 'var(--border-subtle)' }}
              onClick={() => setIsAccepted(!isAccepted)}
            >
              <div className={cn(
                "w-5 h-5 rounded mt-0.5 flex items-center justify-center transition-colors",
                isAccepted ? "bg-[var(--color-brand-500)] text-white" : "border-2 border-slate-300 bg-white"
              )}>
                {isAccepted && <CheckCircle2 size={14} />}
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">Declaro la originalidad de esta idea</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">Acepto las bases de la convocatoria y entiendo que una vez enviada, no podré realizar cambios adicionales.</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="ghost" className="flex-1" onClick={() => setIsCommitmentOpen(false)}>Cancelar</Button>
            <Button className="flex-2" disabled={!isAccepted} onClick={handleSend}>Enviar Definitivamente</Button>
          </div>
        </ModalContent>
      </Modal>
    </PageWrapper>
  );
}

function PostSubmissionDashboard({ proposal }: { proposal: Proposal }) {
  console.log('Visualizando propuesta enviada:', proposal.id);
  return (
    <PageWrapper 
      breadcrumbs={[
        { label: 'INICIO', href: '/dashboard' },
        { label: 'Nueva Propuesta', href: '#' },
        { label: 'Propuesta Enviada', active: true }
      ]}
      className="pb-20"
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-10">
        {/* Success Header */}
        <div className="text-center flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-[32px] bg-emerald-100 text-emerald-600 flex items-center justify-center animate-bounce shadow-xl shadow-emerald-100">
            <CheckCircle2 size={40} />
          </div>
          <div>
            <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tight">¡Propuesta Enviada!</h1>
            <p className="text-lg text-[var(--text-muted)] mt-2">Tu idea está ahora en proceso de validación oficial.</p>
          </div>
        </div>

        {/* Status Timeline */}
        <Card className="p-10 border-[var(--border-subtle)] shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6">
            <Badge variant="default" className="px-4 py-1.5 text-xs bg-blue-600 text-white">EN REVISIÓN</Badge>
          </div>
          
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-12 text-center">LÍNEA DE TIEMPO DEL PROCESO</h3>
          
          <div className="relative px-8">
            {/* Connection Line */}
            <div className="absolute top-4 left-0 right-0 h-1 bg-slate-100" />
            <div className="absolute top-4 left-0 w-1/2 h-1 bg-emerald-500 transition-all duration-1000" />
            
            <div className="relative flex justify-between">
              {[
                { label: 'Creada', date: '12 Abr', status: 'completed' },
                { label: 'Enviada', date: '15 Abr', status: 'completed' },
                { label: 'En Revisión', date: 'Actual', status: 'active' },
                { label: 'Asignada', date: '--', status: 'pending' }
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center gap-3 z-10">
                  <div className={cn(
                    "w-9 h-9 rounded-full border-4 border-white shadow-lg flex items-center justify-center transition-colors duration-500",
                    step.status === 'completed' ? "bg-emerald-500 text-white" : 
                    step.status === 'active' ? "bg-blue-600 text-white animate-pulse" : "bg-slate-200 text-white"
                  )}>
                    {step.status === 'completed' ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-black text-[var(--text-primary)] uppercase tracking-tighter">{step.label}</p>
                    <p className="text-[10px] text-slate-400 font-bold">{step.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Mentor Observations */}
          <Card className="p-8 border-[var(--border-subtle)] shadow-sm bg-slate-50/50">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-blue-600">
                <Users size={20} />
              </div>
              <h4 className="font-bold text-[var(--text-primary)]">Observaciones del Comité</h4>
            </div>
            
            <div className="p-6 rounded-3xl bg-white border border-slate-100 shadow-sm italic text-sm text-slate-600 leading-relaxed">
              "La propuesta tiene un enfoque tecnológico sólido. Recomendamos fortalecer la sección de público objetivo detallando el segmento de mercado inicial. Pendiente de asignar mentor especializado."
            </div>
            
            <div className="mt-8 flex justify-end">
              <Button variant="ghost" disabled className="gap-2">
                Subir Subsanación
              </Button>
            </div>
          </Card>

          {/* Quick Actions */}
          <div className="flex flex-col gap-6">
            <Card className="p-6 border-[var(--border-subtle)] shadow-sm flex items-center justify-between group cursor-pointer hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Video size={24} />
                </div>
                <div>
                  <h5 className="font-bold text-[var(--text-primary)]">Ver Video Pitch</h5>
                  <p className="text-xs text-[var(--text-muted)] tracking-tight">Previsualiza tu presentación enviada</p>
                </div>
              </div>
              <ArrowRight size={20} className="text-slate-300 group-hover:text-blue-600 transition-colors" />
            </Card>

            <div className="p-6 rounded-3xl bg-amber-50 border border-amber-100 flex gap-4">
              <AlertCircle size={24} className="text-amber-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-amber-900">Edición Congelada</p>
                <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                  Para garantizar la transparencia del proceso, los cambios han sido bloqueados. Si necesitas una corrección crítica, contacta al coordinador.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
