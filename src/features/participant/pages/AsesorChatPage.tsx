import { Circle, ChevronLeft, Search, GraduationCap } from 'lucide-react';
import { Button } from '../../../components/ui/Button.tsx';
import { SearchInput } from '../../../components/ui/SearchInput.tsx';
import { OptionImageCard } from '../../../components/ui/OptionImageCard.tsx';
import { Breadcrumbs } from '../../../components/ui/Breadcrumbs.tsx';
import { Chat, type ChatMessage } from '../../../components/ui/Chat.tsx';
import { 
  MOCK_MY_TEAM_PROJECTS, 
  MOCK_ADVISOR_CHATS,
  type MyTeamProject
} from '../../../lib/mockData.ts';
import { cn } from '../../../lib/utils.ts';
import { useState, useMemo } from 'react';
import { useMediaQuery } from 'react-responsive';

/**
 * AsesorChatPage — PAR-09
 * Communication with project advisor.
 * Right sidebar: Project cards + Search for messages.
 */

export function AsesorChatPage() {
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [selectedProjectId, setSelectedProjectId] = useState<string>(MOCK_MY_TEAM_PROJECTS[0].id);
  const [showProjectList, setShowProjectList] = useState(false);
  const [messageSearchQuery, setMessageSearchQuery] = useState('');
  
  // Local state for advisor messages
  const [advisorMessages, setAdvisorMessages] = useState<Record<string, ChatMessage[]>>(MOCK_ADVISOR_CHATS);

  const activeProject = MOCK_MY_TEAM_PROJECTS.find(p => p.id === selectedProjectId) || MOCK_MY_TEAM_PROJECTS[0];
  
  // Filter messages based on search query
  const filteredMessages = useMemo(() => {
    const messages = advisorMessages[selectedProjectId] || [];
    if (!messageSearchQuery.trim()) return messages;
    
    return messages.filter(msg => 
      msg.content.toLowerCase().includes(messageSearchQuery.toLowerCase()) ||
      msg.senderName.toLowerCase().includes(messageSearchQuery.toLowerCase())
    );
  }, [selectedProjectId, advisorMessages, messageSearchQuery]);

  const handleSendMessage = (content: string) => {
    const newMessage: ChatMessage = {
      id: `ma-${Date.now()}`,
      senderId: 'u1',
      senderName: 'Jair Román Mauricio',
      senderAvatar: 'https://i.pravatar.cc/150?u=jair',
      content: content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setAdvisorMessages(prev => ({
      ...prev,
      [selectedProjectId]: [...(prev[selectedProjectId] || []), newMessage]
    }));
  };

  return (
    <div className="flex flex-col md:flex-row h-full overflow-hidden bg-white">
        
        {/* ─── LEFT PANEL: Chat area ─── */}
        <div className={cn(
          "flex-1 flex flex-col min-w-0 bg-white border-r border-slate-100 transition-all",
          isMobile && showProjectList ? "hidden" : "flex"
        )}>
          <Chat 
            messages={filteredMessages}
            onSendMessage={handleSendMessage}
            currentUserId="u1"
            placeholder="Escribe un mensaje al asesor..."
            header={
              <ChatHeader 
                isMobile={isMobile} 
                project={activeProject} 
                onShowProjects={() => setShowProjectList(true)}
              />
            }
          />
        </div>

        {/* ─── RIGHT PANEL: Project List + Search ─── */}
        <div className={cn(
          "w-full md:w-[280px] lg:w-[320px] shrink-0 bg-white flex flex-col border-l border-slate-100 transition-all",
          isMobile && !showProjectList ? "hidden" : "flex"
        )}>
          {/* Header Sidebar */}
          <div className="p-5 lg:p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isMobile && (
                <Button variant="ghost" size="sm" onClick={() => setShowProjectList(false)} className="p-0 h-8 w-8 rounded-full mr-1">
                  <ChevronLeft size={20} />
                </Button>
              )}
              <h2 className="text-sm lg:text-base font-bold text-[var(--text-primary)]">Proyectos & Asesoría</h2>
            </div>
          </div>

          {/* Search Area (Filters messages) */}
          <div className="px-5 py-4 bg-slate-50/50">
            <div className="mb-2">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Buscar en conversación</span>
            </div>
            <SearchInput 
              placeholder="Ej: presupuesto, reunión..."
              value={messageSearchQuery}
              onChange={(e) => setMessageSearchQuery(e.target.value)}
              onClear={() => setMessageSearchQuery('')}
            />
          </div>

          {/* Project Cards List */}
          <div className="flex-1 overflow-y-auto px-4 pb-4 custom-scrollbar-minimal flex flex-col gap-3 pt-4">
            <h3 className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Mis Proyectos</h3>
            {MOCK_MY_TEAM_PROJECTS.map((project) => (
              <OptionImageCard 
                key={project.id}
                title={project.title}
                subtitle={project.area}
                image={project.image}
                isActive={selectedProjectId === project.id}
                onClick={() => {
                  setSelectedProjectId(project.id);
                  if (isMobile) setShowProjectList(false);
                }}
                activeIndicatorColor="emerald"
              />
            ))}
          </div>
        </div>
      </div>
  );
}

/** Chat header component */
function ChatHeader({ isMobile, project, onShowProjects }: { isMobile: boolean; project: MyTeamProject; onShowProjects: () => void }) {
  return (
    <div className="px-4 md:px-6 lg:px-8 pt-4 md:pt-6 lg:pt-8 pb-3 md:pb-4 border-b border-slate-100 bg-white flex flex-col gap-4 shrink-0">
      <Breadcrumbs 
        items={[
          { label: 'INICIO', href: '/dashboard' },
          { label: 'Chat con Asesor', active: true }
        ]} 
      />
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-[var(--color-brand-50)] flex items-center justify-center border border-[var(--color-brand-100)] shrink-0 shadow-sm text-[var(--color-brand-600)]">
             <GraduationCap size={24} />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm md:text-lg font-bold text-[var(--text-primary)] tracking-tight truncate">
              Asesoría: {project.title}
            </h1>
            <div className="flex items-center gap-2">
              <Circle size={7} fill="var(--color-success)" className="text-[var(--color-success)]" />
              <span className="text-[10px] md:text-xs text-[var(--text-muted)] font-medium truncate">
                Chat directo con el asesor · {project.area}
              </span>
            </div>
          </div>
        </div>
        
        {isMobile && (
          <Button variant="ghost" size="sm" onClick={onShowProjects} className="bg-slate-50 border border-slate-200">
            <Search size={16} className="mr-1" />
            Proyectos
          </Button>
        )}
      </div>
    </div>
  );
}
