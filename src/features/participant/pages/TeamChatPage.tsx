import { Circle, ChevronLeft, Search } from 'lucide-react';
import { Button } from '../../../components/ui/Button.tsx';
import { SearchInput } from '../../../components/ui/SearchInput.tsx';
import { OptionImageCard } from '../../../components/ui/OptionImageCard.tsx';
import { Breadcrumbs } from '../../../components/ui/Breadcrumbs.tsx';
import { Chat, type ChatMessage } from '../../../components/ui/Chat.tsx';
import { 
  MOCK_MY_TEAM_PROJECTS, 
  MOCK_PROJECT_CHATS
} from '../../../lib/mockData.ts';
import { cn } from '../../../lib/utils.ts';
import { useState, useMemo } from 'react';
import { useMediaQuery } from 'react-responsive';

/**
 * TeamChatPage — PAR-09
 * Refactored to support project-based general chats only.
 * Right sidebar: White theme, project cards with image background.
 */

export function TeamChatPage() {
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [selectedProjectId, setSelectedProjectId] = useState<string>(MOCK_MY_TEAM_PROJECTS[0].id);
  const [showProjectList, setShowProjectList] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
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

  const handleSendMessage = (content: string) => {
    const newMessage: ChatMessage = {
      id: `m-${Date.now()}`,
      senderId: 'u1',
      senderName: 'Jair Román Mauricio',
      senderAvatar: 'https://i.pravatar.cc/150?u=jair',
      content: content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setProjectMessages(prev => ({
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
            messages={currentMessages}
            onSendMessage={handleSendMessage}
            currentUserId="u1"
            placeholder="Escribe un mensaje al equipo..."
            header={
              <ChatHeader 
                isMobile={isMobile} 
                project={activeProject} 
                onShowProjects={() => setShowProjectList(true)}
              />
            }
          />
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
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No se encontraron chats</p>
              </div>
            )}
          </div>
        </div>
      </div>
  );
}

/** Chat header component */
function ChatHeader({ isMobile, project, onShowProjects }: { isMobile: boolean; project: any; onShowProjects: () => void }) {
  return (
    <div className="px-4 md:px-6 lg:px-8 pt-4 md:pt-6 lg:pt-8 pb-3 md:pb-4 border-b border-slate-100 bg-white flex flex-col gap-4 shrink-0">
      <Breadcrumbs 
        items={[
          { label: 'INICIO', href: '/dashboard' },
          { label: 'Chat de Equipo', active: true }
        ]} 
      />
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 shrink-0 overflow-hidden shadow-sm">
             <img src={project.image} className="w-full h-full object-cover" alt="" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm md:text-lg font-bold text-[var(--text-primary)] tracking-tight truncate">
              Chat General: {project.title}
            </h1>
            <div className="flex items-center gap-2">
              <Circle size={7} fill="var(--color-success)" className="text-[var(--color-success)]" />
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
    </div>
  );
}
