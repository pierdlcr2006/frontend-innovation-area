import { Send, Smile, Circle, ChevronLeft, Search } from 'lucide-react';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { Input } from '../../../components/ui/Input.tsx';
import { Button } from '../../../components/ui/Button.tsx';
import { SearchInput } from '../../../components/ui/SearchInput.tsx';
import { ChatAttachment } from '../../../components/ui/ChatAttachment.tsx';
import { ProjectSelectionCard } from '../../../components/ui/ProjectSelectionCard.tsx';
import { 
  MOCK_MY_TEAM_PROJECTS, 
  MOCK_PROJECT_CHATS, 
  type ChatMessage 
} from '../../../lib/mockData.ts';
import { cn } from '../../../lib/utils.ts';
import { useRef, useEffect, useState, useMemo } from 'react';
import { useMediaQuery } from 'react-responsive';

/**
 * TeamChatPage — PAR-09
 * Refactored to support project-based general chats only.
 * Right sidebar: White theme, project cards with image background.
 */

export function TeamChatPage() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [selectedProjectId, setSelectedProjectId] = useState<string>(MOCK_MY_TEAM_PROJECTS[0].id);
  const [showProjectList, setShowProjectList] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  
  // Local state for project messages to allow "sending" new messages
  const [projectMessages, setProjectMessages] = useState<Record<string, ChatMessage[]>>(MOCK_PROJECT_CHATS);

  // Filter projects based on search query
  const filteredProjects = useMemo(() => {
    return MOCK_MY_TEAM_PROJECTS.filter(p => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.area.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const activeProject = MOCK_MY_TEAM_PROJECTS.find(p => p.id === selectedProjectId) || MOCK_MY_TEAM_PROJECTS[0];
  const currentMessages = projectMessages[selectedProjectId] || [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [selectedProjectId, projectMessages]);

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;

    const newMessage: ChatMessage = {
      id: `m-${Date.now()}`,
      senderId: 'u1',
      senderName: 'Jair Román Mauricio',
      senderAvatar: 'https://i.pravatar.cc/150?u=jair',
      content: messageInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setProjectMessages(prev => ({
      ...prev,
      [selectedProjectId]: [...(prev[selectedProjectId] || []), newMessage]
    }));
    
    setMessageInput('');
  };

  return (
    <div className="flex flex-col md:flex-row h-full overflow-hidden bg-white">
        
        {/* ─── LEFT PANEL: Chat area ─── */}
        <div className={cn(
          "flex-1 flex flex-col min-w-0 bg-white border-r border-slate-100 transition-all",
          isMobile && showProjectList ? "hidden" : "flex"
        )}>
          
          {/* Chat Header */}
          <ChatHeader 
            isMobile={isMobile} 
            project={activeProject} 
            onShowProjects={() => setShowProjectList(true)}
          />

          {/* Messages Area */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 flex flex-col gap-4 md:gap-5 custom-scrollbar-minimal bg-slate-50/40"
          >
            {currentMessages.length > 0 ? (
              currentMessages.map((msg) => {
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
              })
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-3">
                 <Circle size={40} className="text-slate-100" fill="currentColor" />
                 <p className="text-sm font-semibold">No hay mensajes en este proyecto todavía.</p>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-3 md:p-5 border-t border-slate-100 bg-white shrink-0">
            <div className="flex items-center gap-2 md:gap-3">
              <ChatAttachment onSelect={(type) => console.log('Selected attachment type:', type)} />
              
              <div className="relative flex-1">
                <Input 
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Escribe un mensaje al equipo..." 
                  className="pr-12 h-11 md:h-12 rounded-2xl bg-slate-50 border-slate-200 shadow-sm focus:bg-white transition-all"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer hover:text-[var(--color-brand-600)] transition-colors">
                  <Smile size={20} />
                </div>
              </div>
              
              <Button 
                onClick={handleSendMessage}
                disabled={!messageInput.trim()}
                size="sm" 
                className={cn(
                  "w-11 h-11 md:w-12 md:h-12 p-0 rounded-2xl shadow-lg transition-all transform active:scale-95 shrink-0",
                  messageInput.trim() 
                    ? "bg-[var(--color-brand-700)] hover:bg-[var(--color-brand-800)] text-white" 
                    : "bg-slate-100 text-slate-300"
                )}
              >
                <Send size={18} />
              </Button>
            </div>
          </div>
        </div>

        {/* ─── RIGHT PANEL: Project List ─── */}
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
              <h2 className="text-sm lg:text-base font-bold text-[var(--text-primary)]">Chats de los proyectos</h2>
            </div>
          </div>

          {/* Search Area */}
          <div className="px-5 py-4">
            <SearchInput 
              placeholder="Buscar chat de proyecto..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
            />
          </div>

          {/* Project Cards List */}
          <div className="flex-1 overflow-y-auto px-4 pb-4 custom-scrollbar-minimal flex flex-col gap-3 p-1">
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <ProjectSelectionCard 
                  key={project.id}
                  project={project}
                  isActive={selectedProjectId === project.id}
                  onClick={() => {
                    setSelectedProjectId(project.id);
                    if (isMobile) setShowProjectList(false);
                  }}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No se encontraron chats</p>
              </div>
            )}
          </div>

          {/* Simple Info Footer */}
          <div className="p-5 lg:p-6 border-t border-slate-100 bg-slate-50/50 shrink-0">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Resumen de chats</p>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Mensajes hoy</span>
              <span className="text-[var(--color-brand-600)]">24</span>
            </div>
          </div>
        </div>
      </div>
  );
}

/** Chat header component */
function ChatHeader({ isMobile, project, onShowProjects }: { isMobile: boolean; project: any; onShowProjects: () => void }) {
  return (
    <div className="px-4 md:px-6 lg:px-8 py-3 md:py-4 border-b border-slate-100 bg-white flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3 md:gap-4">
        <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 shrink-0 overflow-hidden shadow-sm">
           <img src={project.image} className="w-full h-full object-cover" alt="" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm md:text-lg font-bold text-[var(--text-primary)] tracking-tight truncate">
            Chat General: {project.title}
          </h1>
          <div className="flex items-center gap-2">
            <Circle size={7} fill="#10b981" className="text-emerald-500" />
            <span className="text-[10px] md:text-xs text-[var(--text-muted)] font-medium truncate">
              4 integrantes activos · {project.area}
            </span>
          </div>
        </div>
      </div>
      
      {isMobile && (
        <Button variant="ghost" size="sm" onClick={onShowProjects} className="bg-slate-50 border border-slate-200">
          <Search size={16} className="mr-1" />
          Chats
        </Button>
      )}
    </div>
  );
}
