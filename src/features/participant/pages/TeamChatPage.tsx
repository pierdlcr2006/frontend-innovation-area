import { Send, Plus, Smile, Circle, Search } from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell.tsx';

import { Avatar } from '../../../components/ui/Avatar.tsx';
import { Input } from '../../../components/ui/Input.tsx';
import { Button } from '../../../components/ui/Button.tsx';
import { Badge } from '../../../components/ui/Badge.tsx';
import { MOCK_CHAT_MESSAGES, MOCK_TEAM_MEMBERS } from '../../../lib/mockData.ts';
import { cn } from '../../../lib/utils.ts';
import { useRef, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';

/**
 * TeamChatPage — PAR-09
 * Tokens: --color-brand-900, --color-brand-700, --color-brand-400, --text-primary, --text-muted, --border-subtle
 * Animations: none (chat is real-time, no entry animation needed)
 * Responsive: 1 col mobile (members header), 2 cols md+ (sidebar + chat)
 */

/** Currently selected member for private chat, null = group chat */
const ACTIVE_MEMBER_ID: string | null = null;

export function TeamChatPage() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(ACTIVE_MEMBER_ID);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  return (
    <AppShell>
      {/* Full-bleed container — no PageWrapper max-width, fills entire area */}
      <div className="flex flex-col md:flex-row h-[calc(100dvh-64px)] overflow-hidden">
        
        {/* ─── LEFT PANEL: Chat area ─── */}
        <div className="flex-1 flex flex-col min-w-0 bg-white border-r border-slate-100">
          
          {/* Chat Header */}
          <ChatHeader isMobile={isMobile} selectedMemberId={selectedMemberId} />

          {/* Messages Area */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 flex flex-col gap-4 md:gap-5 custom-scrollbar-minimal bg-slate-50/30"
          >
            {MOCK_CHAT_MESSAGES.filter(msg => {
              if (selectedMemberId === null) return true; // General chat shows all for now
              // Private chat: show messages from/to selected member and me (u1)
              return (msg.senderId === selectedMemberId && msg.senderId !== 'u1') || (msg.senderId === 'u1' && selectedMemberId !== null);
            }).map((msg) => {
              const isMe = msg.senderId === 'u1';
              return (
                <div key={msg.id} className={cn("flex items-end gap-3", isMe && "flex-row-reverse")}>
                  {!isMe && <Avatar src={msg.senderAvatar} fallback={msg.senderName.substring(0, 2)} className="w-8 h-8 shrink-0" />}
                  <div className={cn(
                    "flex flex-col gap-1 max-w-[80%] md:max-w-[65%] lg:max-w-[55%]",
                    isMe ? "items-end" : "items-start"
                  )}>
                    {!isMe && <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase ml-2">{msg.senderName}</span>}
                    <div className={cn(
                      "px-4 py-3 rounded-[18px] text-sm font-medium shadow-sm",
                      isMe 
                        ? "bg-[var(--color-brand-700)] text-white rounded-br-sm" 
                        : "bg-white text-[var(--text-primary)] rounded-bl-sm border border-slate-100"
                    )}>
                      {msg.content}
                    </div>
                    <span className="text-[9px] font-bold text-slate-400 mt-0.5 px-1">{msg.timestamp}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input Area */}
          <div className="p-3 md:p-5 border-t border-slate-100 bg-white">
            <div className="flex items-center gap-2 md:gap-3">
              <Button variant="ghost" size="sm" className="w-10 h-10 p-0 rounded-full bg-slate-50 border border-slate-200 shadow-sm shrink-0 hover:bg-slate-100">
                <Plus size={20} className="text-slate-400" />
              </Button>
              <div className="relative flex-1">
                <Input 
                  placeholder="Escribe un mensaje..." 
                  className="pr-12 h-11 md:h-12 rounded-2xl bg-slate-50 border-slate-200 shadow-sm focus:bg-white"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer hover:text-[var(--color-brand-600)] transition-colors">
                  <Smile size={20} />
                </div>
              </div>
              <Button size="sm" className="w-11 h-11 md:w-12 md:h-12 p-0 rounded-2xl shadow-lg bg-[var(--color-brand-700)] hover:bg-[var(--color-brand-800)] shrink-0">
                <Send size={18} className="text-white" />
              </Button>
            </div>
          </div>
        </div>

        {/* ─── RIGHT PANEL: Integrantes del equipo ─── */}
        {!isMobile && <MembersSidebar selectedMemberId={selectedMemberId} onSelectMember={setSelectedMemberId} />}
      </div>
    </AppShell>
  );
}

/* ════════════════════════════════════════════════════════════
   SUB-COMPONENTS (kept < 150 lines each per AGENTS.md rule)
   ════════════════════════════════════════════════════════════ */

/** Members sidebar — hidden on mobile, visible on md+ */
function MembersSidebar({ selectedMemberId, onSelectMember }: { selectedMemberId: string | null; onSelectMember: (id: string | null) => void }) {
  return (
    <div className="w-[280px] lg:w-[320px] shrink-0 bg-[var(--color-brand-500)] flex flex-col border-l border-white/5 overflow-hidden">
      {/* Sidebar Header */}
      <div className="p-5 lg:p-6 border-b border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center border border-white/20">
            <Send size={16} className="text-[var(--color-brand-400)]" />
          </div>
          <div>
            <h2 className="text-sm lg:text-base font-bold text-white">Comunicación</h2>
            <p className="text-[10px] text-white/40 font-medium">Equipo · EcoTech 2024</p>
          </div>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input 
            type="text"
            placeholder="Buscar integrante..."
            className="w-full h-9 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 pl-9 pr-3 outline-none focus:border-white/20 focus:bg-white/10 transition-all"
          />
        </div>
      </div>

      {/* Group Chat Option */}
      <button
        onClick={() => onSelectMember(null)}
        className={cn(
          "mx-3 mt-3 p-3 rounded-xl flex items-center gap-3 transition-all text-left",
          selectedMemberId === null 
            ? "bg-white/10 border border-white/20" 
            : "hover:bg-white/5 border border-transparent"
        )}
      >
        <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-700)] flex items-center justify-center text-white">
          <Send size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-sm font-bold text-white block truncate">Chat General</span>
          <span className="text-[10px] text-white/40 font-medium">{MOCK_TEAM_MEMBERS.length} integrantes</span>
        </div>
        <Badge className="bg-[var(--color-brand-500)] text-white border-0 text-[9px] px-2 py-0.5 font-bold">3</Badge>
      </button>

      {/* Divider */}
      <div className="px-5 py-3">
        <span className="text-[9px] font-bold text-white/30 uppercase tracking-[0.2em]">Integrantes</span>
      </div>

      {/* Members List */}
      <div className="flex-1 overflow-y-auto px-3 pb-4 custom-scrollbar-minimal flex flex-col gap-1">
        {MOCK_TEAM_MEMBERS.map((member) => {
          const isOnline = member.id === 'u1' || member.id === 'u2';
          const isSelected = selectedMemberId === member.id;
          
          return (
            <button
              key={member.id}
              onClick={() => onSelectMember(member.id)}
              className={cn(
                "w-full p-3 rounded-xl flex items-center gap-3 transition-all text-left group",
                isSelected 
                  ? "bg-white/10 border border-white/20" 
                  : "hover:bg-white/5 border border-transparent"
              )}
            >
              <div className="relative shrink-0">
                <Avatar src={member.avatar} fallback={member.name.substring(0, 2)} className="w-9 h-9 lg:w-10 lg:h-10" />
                <Circle 
                  size={10} 
                  fill={isOnline ? '#10b981' : '#6b7280'} 
                  className={cn("absolute -bottom-0.5 -right-0.5 border-2 border-[var(--color-brand-500)] rounded-full", isOnline ? "text-emerald-500" : "text-gray-500")} 
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs lg:text-sm font-bold text-white block truncate group-hover:text-[var(--color-brand-400)] transition-colors">
                  {member.name}
                </span>
                <span className="text-[10px] text-white/40 font-medium truncate block">{member.role}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer / Project Info */}
      <div className="p-4 lg:p-5 border-t border-white/10 bg-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <Circle size={8} fill="#10b981" className="text-emerald-500" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold text-white/60 block">Proyecto Activo</span>
            <span className="text-xs font-bold text-white truncate block">EcoTech 2024</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Chat header — compact avatars on mobile, full title on tablet/desktop */
function ChatHeader({ isMobile, selectedMemberId }: { isMobile: boolean; selectedMemberId: string | null }) {
  const selectedMember = MOCK_TEAM_MEMBERS.find(m => m.id === selectedMemberId);
  const title = selectedMember ? selectedMember.name : "Chat General";
  const subtitle = selectedMember 
    ? (selectedMember.id === 'u2' ? "En línea · Chat privado" : "Visto hace 5m · Chat privado")
    : `${MOCK_TEAM_MEMBERS.length} integrantes · EcoTech 2024`;

  return (
    <div className="px-4 md:px-6 lg:px-8 py-3 md:py-4 border-b border-slate-100 bg-white flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3 md:gap-4">
        {/* Mobile: show compact member avatars or single avatar */}
        {isMobile && !selectedMember && (
          <div className="flex -space-x-2 mr-1">
            {MOCK_TEAM_MEMBERS.slice(0, 3).map((m) => (
              <Avatar key={m.id} src={m.avatar} fallback={m.name[0]} className="w-8 h-8 ring-2 ring-white" />
            ))}
            {MOCK_TEAM_MEMBERS.length > 3 && (
              <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-500">
                +{MOCK_TEAM_MEMBERS.length - 3}
              </div>
            )}
          </div>
        )}
        {isMobile && selectedMember && (
          <Avatar src={selectedMember.avatar} fallback={selectedMember.name[0]} className="w-9 h-9 border-2 border-white shadow-sm" />
        )}
        <div>
          <h1 className="text-sm md:text-lg font-bold text-[var(--text-primary)] tracking-tight">{title}</h1>
          <div className="flex items-center gap-2">
            <Circle size={7} fill={selectedMember && selectedMember.id !== 'u2' ? "#94a3b8" : "#10b981"} className={selectedMember && selectedMember.id !== 'u2' ? "text-slate-400" : "text-emerald-500"} />
            <span className="text-[10px] md:text-xs text-[var(--text-muted)] font-medium">
              {subtitle}
            </span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        {!selectedMember && (
          <Badge variant="neutral" className="hidden sm:flex bg-slate-50 text-slate-500 border-slate-200 text-[10px]">
            {MOCK_CHAT_MESSAGES.length} mensajes
          </Badge>
        )}
      </div>
    </div>
  );
}
