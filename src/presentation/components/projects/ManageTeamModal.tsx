import { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Award, 
  BarChart3, 
  Mail, 
  ChevronRight, 
  CheckCircle2
} from 'lucide-react';
import { 
  Modal, 
  ModalContent, 
  ModalHeader, 
  ModalTitle, 
  ModalDescription 
} from '../ui/Modal';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { cn } from '@shared/utils';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/Select';
import type { TeamMember } from '@presentation/mocks/mockData';

interface ManageTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: TeamMember[];
}

const INTERNAL_ROLES = [
  { id: 'leader', label: 'Líder de Proyecto', icon: <Award size={14} className="text-[var(--color-warning)]" /> },
  { id: 'treasurer', label: 'Tesorero', icon: <Shield size={14} className="text-[var(--color-info)]" /> },
  { id: 'secretary', label: 'Secretario', icon: <Shield size={14} className="text-[var(--color-success)]" /> },
  { id: 'member', label: 'Integrante', icon: <Users size={14} className="text-[var(--text-muted)]" /> },
];

export function ManageTeamModal({ isOpen, onClose, members }: ManageTeamModalProps) {
  const [activeTab, setActiveTab] = useState<'members' | 'invite' | 'participation'>('members');
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Local state to manage roles dynamically
  const [currentMembers, setCurrentMembers] = useState<TeamMember[]>(members);
  const [invitations, setInvitations] = useState<string[]>(['maria.gonzalez@univ.edu.pe']);

  // Sync with props when modal opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setCurrentMembers(members);
      }, 0);
      return () => clearTimeout(timer);
      // We don't reset invitations here as per "al cambiar de interfaz y volver debe de salir la invitacion"
      // If the user wants it to reset ONLY on modal close, we can do it in a cleanup or on open.
      // But let's keep it persistent while the session lasts for now.
    }
  }, [isOpen, members]);

  const handleInvite = () => {
    if (!inviteEmail) return;
    setIsInviting(true);
    // Simulate API call
    setTimeout(() => {
      setIsInviting(false);
      setShowSuccess(true);
      setInvitations(prev => [...prev, inviteEmail]);
      setInviteEmail('');
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1500);
  };

  const handleCancelInvite = (email: string) => {
    setInvitations(prev => prev.filter(inv => inv !== email));
  };

  const handleRoleChange = (memberId: string, newRoleId: string) => {
    setCurrentMembers(prev => {
      // Create a copy of members
      const updated = prev.map(m => {
        // If assigning a new leader, remove leader status from everyone else
        if (newRoleId === 'leader') {
          return {
            ...m,
            isLeader: m.id === memberId,
            role: m.id === memberId ? 'Líder de Proyecto' : (m.isLeader ? 'Integrante' : m.role)
          };
        }
        
        // If it's the target member, just update their role
        if (m.id === memberId) {
          const roleLabel = INTERNAL_ROLES.find(r => r.id === newRoleId)?.label || 'Integrante';
          return {
            ...m,
            isLeader: newRoleId === 'leader',
            role: roleLabel
          };
        }
        
        return m;
      });
      return updated;
    });
  };

  return (
    <Modal open={isOpen} onOpenChange={onClose}>
      <ModalContent className="max-w-3xl h-[85vh] overflow-hidden p-0 border-none bg-[var(--surface-base)] shadow-[var(--shadow-modal)] flex flex-col md:flex-row">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-64 bg-[var(--surface-base)] border-b md:border-b-0 md:border-r border-[var(--border-default)] p-6 shrink-0 flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-[var(--surface-subtle)] flex items-center justify-center text-[var(--color-brand-600)] border border-[var(--border-subtle)] shadow-sm">
              <Users size={20} />
            </div>
            <div className="flex flex-col">
              <h2 className="text-sm font-black text-[var(--text-primary)] leading-tight uppercase tracking-tight">Gestión</h2>
              <span className="text-[10px] font-bold text-[var(--text-muted)] tracking-wider uppercase">Equipo CDI</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <TabButton 
              active={activeTab === 'members'} 
              onClick={() => setActiveTab('members')}
              icon={<Shield size={18} />}
              label="Integrantes y Roles"
            />
            <TabButton 
              active={activeTab === 'invite'} 
              onClick={() => setActiveTab('invite')}
              icon={<UserPlus size={18} />}
              label="Invitar Compañeros"
            />
            <TabButton 
              active={activeTab === 'participation'} 
              onClick={() => setActiveTab('participation')}
              icon={<BarChart3 size={18} />}
              label="Participación"
            />
          </div>

          <div className="mt-auto pt-8 hidden md:block">
            <div className="p-4 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
              <p className="text-[10px] font-bold text-[var(--text-secondary)] leading-relaxed">
                El líder del proyecto tiene permisos para gestionar hitos y bitácoras.
              </p>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col h-full bg-[var(--surface-subtle)]/30 overflow-hidden">
            <ModalHeader className="px-8 pt-8 pb-4">
              <ModalTitle className="text-xl font-black tracking-tight text-[var(--text-primary)] uppercase">
                {activeTab === 'members' && 'Roles del Equipo'}
                {activeTab === 'invite' && 'Nuevos Integrantes'}
                {activeTab === 'participation' && 'Métricas de Equipo'}
              </ModalTitle>
              <ModalDescription className="text-sm font-medium text-[var(--text-muted)]">
                {activeTab === 'members' && 'Asigna responsabilidades internas a los integrantes del equipo.'}
                {activeTab === 'invite' && 'Invita a otros estudiantes de la sede a unirse a tu proyecto.'}
                {activeTab === 'participation' && 'Visualiza el aporte y compromiso de cada integrante en el desarrollo.'}
              </ModalDescription>
            </ModalHeader>

            <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">
              {activeTab === 'members' && (
                <div className="flex flex-col gap-4 mt-4">
                  {currentMembers.map(member => (
                    <MemberRoleRow 
                      key={member.id} 
                      member={member} 
                      onRoleChange={(newRole) => handleRoleChange(member.id, newRole)}
                    />
                  ))}
                </div>
              )}

              {activeTab === 'invite' && (
                <div className="flex flex-col gap-8 mt-6">
                  <div className="flex flex-col gap-3">
                    <label className="text-[10px] font-black text-[var(--text-primary)] uppercase tracking-widest ml-1">CORREO INSTITUCIONAL</label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={18} />
                        <Input 
                          placeholder="estudiante@universidad.edu.pe" 
                          className="pl-12 h-14 rounded-2xl bg-[var(--surface-base)] border-[var(--border-default)] focus:ring-[var(--color-brand-500)]"
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                        />
                      </div>
                      <Button 
                        onClick={handleInvite}
                        disabled={isInviting || !inviteEmail}
                        variant="navy"
                        className="h-14 px-8 rounded-2xl font-black shadow-lg transition-all active:scale-95 uppercase tracking-wider"
                      >
                        {isInviting ? 'Enviando...' : 'Invitar'}
                      </Button>
                    </div>
                  </div>

                  {showSuccess && (
                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-[var(--color-success-bg)] border border-[var(--color-success)]/20 text-[var(--color-success)] animate-in fade-in slide-in-from-top-2">
                      <CheckCircle2 size={20} />
                      <p className="text-sm font-bold">Invitación enviada correctamente al estudiante.</p>
                    </div>
                  )}

                  <div className="flex flex-col gap-4">
                    <h4 className="text-xs font-black text-[var(--text-primary)] uppercase tracking-widest ml-1">PENDIENTES</h4>
                    
                    {invitations.length > 0 ? (
                      invitations.map((email) => (
                        <div key={email} className="flex items-center justify-between p-5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] group hover:bg-[var(--surface-base)] transition-colors animate-in fade-in slide-in-from-left-2">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-[var(--border-strong)] flex items-center justify-center text-[var(--text-muted)]">
                              <Users size={18} />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-[var(--text-secondary)]">{email}</span>
                              <span className="text-[10px] font-bold text-[var(--color-warning)] uppercase tracking-wider">Esperando respuesta</span>
                            </div>
                          </div>
                          <Button 
                            onClick={() => handleCancelInvite(email)}
                            variant="outlined"
                            className="text-[var(--color-danger)] border-[var(--color-danger)]/20 hover:bg-[var(--color-danger-bg)] rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-wider transition-all shadow-md active:scale-95"
                          >
                            Cancelar
                          </Button>
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 px-4 rounded-3xl bg-[var(--surface-subtle)] border border-dashed border-[var(--border-default)]">
                         <Mail className="text-[var(--text-disabled)] mb-2" size={24} />
                         <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">No hay invitaciones pendientes</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'participation' && (
                <div className="flex flex-col gap-6 mt-6">
                  {currentMembers.map(member => (
                    <div key={member.id} className="flex flex-col gap-3 p-5 rounded-3xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar src={member.avatar} fallback={member.name[0]} size="sm" />
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-[var(--text-primary)]">{member.name}</span>
                            <span className="text-[10px] text-[var(--text-muted)] font-medium">12 aportes realizados</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-[var(--color-brand-600)] bg-[var(--surface-base)] px-3 py-1 rounded-full border border-[var(--border-subtle)] shadow-sm">
                           <span className="text-xs font-black">85%</span>
                        </div>
                      </div>
                      
                      <div className="w-full h-2 bg-[var(--border-default)] rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-[var(--color-brand-500)] to-[var(--color-accent-400)] rounded-full" 
                          style={{ width: member.isLeader ? '95%' : '85%' }}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between mt-1">
                         <div className="flex gap-2">
                           <div className="w-5 h-5 rounded-md bg-[var(--color-success-bg)] flex items-center justify-center text-[var(--color-success)]">
                             <CheckCircle2 size={10} />
                           </div>
                           <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-tight">Bitácoras al día</span>
                         </div>
                         <span className="text-[10px] font-black text-[var(--text-muted)]">ULT. APORTE: AYER</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
      </ModalContent>
    </Modal>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group relative",
        active 
          ? "bg-[var(--text-primary)] text-[var(--text-inverse)] shadow-xl" 
          : "text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
      )}
    >
      <span className={cn(
        "transition-transform group-hover:scale-110",
        active ? "text-[var(--text-inverse)]" : "text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
      )}>
        {icon}
      </span>
      <span className="text-sm font-bold truncate">{label}</span>
      {active && <ChevronRight size={16} className="ml-auto text-[var(--text-inverse)]/50" />}
    </button>
  );
}

function MemberRoleRow({ member, onRoleChange }: { member: TeamMember, onRoleChange: (role: string) => void }) {
  const [isChanging, setIsChanging] = useState(false);
  
  const currentRoleValue = member.isLeader ? 'leader' : 
                          INTERNAL_ROLES.find(r => r.label === member.role)?.id || 'member';

  return (
    <div className="flex items-center justify-between p-4 md:p-5 rounded-3xl bg-[var(--surface-base)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-card)] transition-all group">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Avatar src={member.avatar} fallback={member.name[0]} size="md" />
          {member.isLeader && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--color-warning)] rounded-full border-2 border-[var(--surface-base)] flex items-center justify-center shadow-sm animate-in zoom-in">
              <Award size={10} className="text-[var(--text-inverse)]" />
            </div>
          )}
        </div>
        <div className="flex flex-col min-w-0">
          <h4 className="text-sm font-black text-[var(--text-primary)] truncate">{member.name}</h4>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">{member.role}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex flex-col items-end">
           <Select 
             value={currentRoleValue} 
             onValueChange={(value) => {
               setIsChanging(true);
               onRoleChange(value);
               setTimeout(() => setIsChanging(false), 800);
             }}
           >
             <SelectTrigger variant="pill" className="w-[180px]">
               <SelectValue placeholder="Seleccionar rol" />
             </SelectTrigger>
             <SelectContent>
               {INTERNAL_ROLES.map(role => (
                 <SelectItem key={role.id} value={role.id}>
                   <div className="flex items-center gap-2">
                     {role.icon}
                     <span>{role.label}</span>
                   </div>
                 </SelectItem>
               ))}
             </SelectContent>
           </Select>
           
           {isChanging && (
             <div className="absolute -bottom-5 right-1 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
               <CheckCircle2 size={10} className="text-[var(--color-success)]" />
               <span className="text-[8px] font-bold text-[var(--color-success)] uppercase">Guardado</span>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

