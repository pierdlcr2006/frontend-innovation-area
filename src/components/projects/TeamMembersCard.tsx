/* src/components/projects/TeamMembersCard.tsx */
import { Users } from 'lucide-react';
import { Card } from '../ui/Card';
import { Avatar } from '../ui/Avatar';
import type { TeamMember } from '../../lib/mockData';

interface TeamMembersCardProps {
  members: TeamMember[];
}

export function TeamMembersCard({ members }: TeamMembersCardProps) {
  return (
    <Card className="p-6 bg-white border-[var(--border-subtle)] shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Users size={20} className="text-[var(--color-brand-500)] shrink-0" />
          <h3 className="font-bold text-[var(--text-primary)] truncate">Equipo del Proyecto</h3>
        </div>
        <div className="flex flex-col items-center justify-center bg-slate-50 px-3 py-2 rounded-2xl border border-slate-100 min-w-[80px] shrink-0 ml-2">
          <span className="text-sm font-black text-[var(--color-brand-600)] leading-none mb-1">
            {members.length}
          </span>
          <span className="text-[8px] font-bold text-[var(--text-muted)] uppercase tracking-[0.1em] leading-none">
            Integrantes
          </span>
        </div>
      </div>
      
      <div className="flex flex-col gap-4">
        {members.map(member => (
          <div key={member.id} className="flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar src={member.avatar} fallback={member.name[0]} size="sm" />
                {member.isLeader && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full border-2 border-white flex items-center justify-center" title="Líder">
                    <span className="text-[8px] text-white font-bold">★</span>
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
    </Card>
  );
}
