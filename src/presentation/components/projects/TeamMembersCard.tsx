import { Users, Settings } from 'lucide-react';
import { Card } from '../ui/Card';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { ManageTeamModal } from './ManageTeamModal';
import type { TeamMember } from '@presentation/mocks/mockData';
import { useState } from 'react';

interface TeamMembersCardProps {
  members: TeamMember[];
}

export function TeamMembersCard({ members }: TeamMembersCardProps) {
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);

  return (
    <Card className="p-6 bg-[var(--surface-base)] border-[var(--border-subtle)] shadow-sm relative overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Users size={20} className="text-[var(--color-brand-500)] shrink-0" />
          <h3 className="font-bold text-[var(--text-primary)] truncate">Equipo del Proyecto</h3>
        </div>
        
        {/* Manage Button — Replaces the member count */}
        <Button 
          onClick={() => setIsManageModalOpen(true)}
          variant="navy"
          className="w-10 h-10 px-0 rounded-2xl hover:scale-110 transition-all shadow-lg active:scale-95 group shrink-0 ml-2 border-none flex items-center justify-center text-[var(--text-inverse)]"
          title="Gestionar equipo"
        >
          <Settings size={20} className="group-hover:rotate-90 transition-transform duration-500" />
        </Button>
      </div>
      
      <div className="flex flex-col gap-4">
        {members.map(member => (
          <div key={member.id} className="flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar src={member.avatar} fallback={member.name[0]} size="sm" />
                {member.isLeader && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--color-warning)] rounded-full border-2 border-[var(--surface-base)] flex items-center justify-center" title="Líder">
                    <span className="text-[8px] text-[var(--text-inverse)] font-bold">★</span>
                  </div>
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-[var(--text-primary)]">{member.name}</span>
                <span className="text-[10px] text-[var(--text-muted)] font-medium">{member.role}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ManageTeamModal 
        isOpen={isManageModalOpen}
        onClose={() => setIsManageModalOpen(false)}
        members={members}
      />
    </Card>
  );
}
