import { useState, useMemo } from 'react';
import { LayoutTemplate, Plus, Pencil, Star } from 'lucide-react';
import { cn } from '../../../lib/utils.ts';
import { Button } from '../../../components/ui/Button.tsx';
<<<<<<< Updated upstream
import { ContextSidebar, ContextSidebarSection } from '../../../components/ui/ContextSidebar.tsx';
=======
import { Input } from '../../../components/ui/Input.tsx';
>>>>>>> Stashed changes
import { Modal, ModalContent, ModalHeader, ModalTitle } from '../../../components/ui/Modal.tsx';
import { KanbanBoard } from '../../../components/kanban/KanbanBoard.tsx';
import { CardDetailModal } from '../../../components/kanban/CardDetailModal.tsx';
import { MOCK_MY_TEAM_PROJECTS } from '../../../lib/mockData.ts';
import { MOCK_KANBAN_BOARDS } from '../../../lib/mockKanbanData.ts';
import { BoardCard } from '../../../components/kanban/BoardCard.tsx';
import type { KanbanBoard as KanbanBoardType, KanbanCard } from '../../../types/kanban.ts';

import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { SearchInput } from '../../../components/ui/SearchInput.tsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/Select.tsx';

export function DiariosPage() {
  
  // View State
  const [currentView, setCurrentView] = useState<'grid' | 'kanban'>('grid');
  const [sidebarFilter, setSidebarFilter] = useState<'todos' | 'marcados'>('todos');
  
  // Project & Board State
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(MOCK_MY_TEAM_PROJECTS[0].id);
  const [boards, setBoards] = useState<KanbanBoardType[]>(MOCK_KANBAN_BOARDS);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Card State
  const [selectedCard, setSelectedCard] = useState<KanbanCard | null>(null);
  
  // Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState<KanbanBoardType | null>(null);

  const activeBoard = useMemo(() => boards.find(b => b.id === selectedBoardId), [boards, selectedBoardId]);

  // Filter boards by PROJECT, SIDEBAR FILTER, and SEARCH
  const filteredBoards = useMemo(() => {
    return boards.filter(b => {
      const matchesProject = b.projectId === selectedProjectId;
      const matchesFilter = sidebarFilter === 'todos' || b.isFavorite;
      const matchesSearch = b.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesProject && matchesFilter && matchesSearch;
    });
  }, [boards, selectedProjectId, sidebarFilter, searchQuery]);

  const handleCreateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardName.trim() || !selectedProjectId) return;
    
    const newBoard: KanbanBoardType = {
      id: `board-${Date.now()}`,
      title: newBoardName,
      projectId: selectedProjectId,
      isFavorite: false,
      lists: []
    };
    
    setBoards(prev => [newBoard, ...prev]);
    setIsCreateModalOpen(false);
    setNewBoardName('');
    setSelectedBoardId(newBoard.id);
    setCurrentView('kanban');
  };

  const handleRenameBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBoard || !newBoardName.trim()) return;
    
    setBoards(prev => prev.map(b => b.id === editingBoard.id ? { ...b, title: newBoardName } : b));
    setIsRenameModalOpen(false);
    setEditingBoard(null);
    setNewBoardName('');
  };

  const handleDeleteBoard = (id: string) => {
    setBoards(prev => prev.filter(b => b.id !== id));
    if (selectedBoardId === id) {
      setSelectedBoardId(null);
      setCurrentView('grid');
    }
  };

  const toggleFavorite = (id: string) => {
    setBoards(prev => prev.map(b => b.id === id ? { ...b, isFavorite: !b.isFavorite } : b));
  };

  const handleProjectSelect = (id: string) => {
    setSelectedProjectId(id);
    setSelectedBoardId(null);
    setCurrentView('grid');
  };

  const breadcrumbs = useMemo(() => {
    const items: { label: string; active: boolean; onClick?: (e: any) => void }[] = [
      { 
        label: 'Diarios', 
        active: currentView === 'grid',
        onClick: (e: any) => { e.preventDefault(); setCurrentView('grid'); setSelectedBoardId(null); }
      }
    ];
    if (currentView === 'kanban' && activeBoard) {
      items.push({ 
        label: activeBoard.title, 
        active: true 
      });
    }
    return items;
  }, [currentView, activeBoard]);

  return (
    <div className="flex h-[calc(100dvh-64px)] overflow-hidden bg-white">
      {/* ─── MAIN AREA ─── */}
      <main className={cn(
        "flex-1 flex flex-col min-w-0 bg-slate-50/30 overflow-x-hidden",
        currentView === 'grid' ? "overflow-y-auto custom-scrollbar" : "overflow-y-hidden"
      )}>
        <PageWrapper
          title={currentView === 'kanban' ? activeBoard?.title : 'Diarios de Progreso'}
          breadcrumbs={breadcrumbs as any}
          fullWidth={currentView === 'kanban'}
          className={cn(currentView === 'kanban' && "h-full flex flex-col")}
          action={
            currentView === 'grid' ? (
              <Button 
                onClick={() => setIsCreateModalOpen(true)}
                className="rounded-xl shadow-lg bg-[var(--text-primary)] hover:bg-[#0c1a2e] text-white flex items-center gap-2 px-4 h-10 border-none transition-all active:scale-95"
              >
                <Plus size={18} className="text-white" />
                <span className="font-bold text-white">Crear Tablero</span>
              </Button>
            ) : null
          }
        >
          {currentView === 'grid' ? (
            <div className="h-full flex flex-col">
              {/* Horizontal Filter Bar */}
              <div className="bg-white border border-slate-100 rounded-[24px] p-4 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm shadow-slate-100/50">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1">
                  {/* Project Selector Dropdown */}
                  <div className="w-full sm:w-72 shrink-0">
                    <Select value={selectedProjectId || ''} onValueChange={handleProjectSelect}>
                      <SelectTrigger className="h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100/50">
                        <SelectValue placeholder="Seleccionar proyecto" />
                      </SelectTrigger>
                      <SelectContent>
                        {MOCK_MY_TEAM_PROJECTS.map((project) => (
                          <SelectItem key={project.id} value={project.id}>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-[var(--text-primary)]">{project.title}</span>
                              <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">{project.area}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Filter Pills (Todos / Marcados) */}
                  <div className="flex bg-slate-100/80 p-1 rounded-xl shrink-0 self-start sm:self-auto">
                    <button
                      onClick={() => setSidebarFilter('todos')}
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all",
                        sidebarFilter === 'todos'
                          ? "bg-white text-[var(--text-primary)] shadow-sm"
                          : "text-slate-500 hover:text-slate-700"
                      )}
                    >
                      <LayoutTemplate size={14} />
                      <span>Todos</span>
                    </button>
                    <button
                      onClick={() => setSidebarFilter('marcados')}
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all",
                        sidebarFilter === 'marcados'
                          ? "bg-white text-[var(--text-primary)] shadow-sm"
                          : "text-slate-500 hover:text-slate-700"
                      )}
                    >
                      <Star size={14} fill={sidebarFilter === 'marcados' ? "currentColor" : "none"} className={cn(sidebarFilter === 'marcados' ? "text-yellow-500" : "")} />
                      <span>Marcados</span>
                    </button>
                  </div>
                </div>

                {/* Search Input */}
                <div className="w-full md:w-72 shrink-0">
                  <SearchInput
                    placeholder="Buscar tablero..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onClear={() => setSearchQuery('')}
                  />
                </div>
              </div>

              {filteredBoards.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center gap-6 max-w-sm mx-auto py-20">
                   <div className="w-24 h-24 rounded-[32px] bg-white shadow-2xl shadow-slate-200 flex items-center justify-center text-[var(--color-brand-600)] border border-slate-50">
                      <LayoutTemplate size={44} strokeWidth={1.5} />
                   </div>
                   <div className="space-y-2">
                     <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight">No hay tableros aquí</h3>
                     <p className="text-sm font-medium text-slate-400 leading-relaxed">
                       {sidebarFilter === 'marcados' 
                         ? "Aún no tienes tableros marcados con estrella en este proyecto." 
                         : "Comienza creando tu primer tablero para organizar los hitos de este proyecto."}
                     </p>
                   </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredBoards.map(board => (
                    <BoardCard 
                      key={board.id}
                      board={board}
                      onClick={() => { setSelectedBoardId(board.id); setCurrentView('kanban'); }}
                      onRename={() => { setEditingBoard(board); setNewBoardName(board.title); setIsRenameModalOpen(true); }}
                      onDelete={() => handleDeleteBoard(board.id)}
                      onToggleFavorite={() => toggleFavorite(board.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 min-h-0 flex flex-col h-full">
              <KanbanBoard 
                key={activeBoard?.id}
                initialBoard={activeBoard!} 
                onCardClick={setSelectedCard} 
              />
            </div>
          )}
        </PageWrapper>
      </main>

      {/* ─── CREATE BOARD MODAL ─── */}
      <Modal open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <ModalContent className="max-w-md p-8 rounded-[40px]">
          <ModalHeader className="mb-6">
            <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-[var(--color-brand-600)] mb-4 border border-slate-100">
              <LayoutTemplate size={32} />
            </div>
            <ModalTitle className="text-2xl font-black tracking-tight">Nuevo Tablero</ModalTitle>
            <p className="text-slate-500 font-medium text-sm">Crea un espacio para organizar tareas</p>
          </ModalHeader>
          
          <form onSubmit={handleCreateBoard} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Nombre del tablero</label>
              <input 
                type="text" 
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                placeholder="Ej: Marketing, Desarrollo..."
                className="w-full h-14 bg-slate-50 border border-slate-100 rounded-2xl px-5 font-bold text-slate-700 focus:bg-white focus:border-[var(--color-brand-400)] focus:ring-4 focus:ring-[var(--color-brand-500)]/10 outline-none transition-all placeholder:text-slate-300"
                autoFocus
              />
            </div>

            <div className="pt-4 flex gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsCreateModalOpen(false)} className="flex-1 h-14 rounded-2xl font-bold">Cancelar</Button>
              <Button type="submit" disabled={!newBoardName.trim()} className="flex-1 h-14 rounded-2xl bg-[var(--text-primary)] hover:bg-[#0c1a2e] text-white font-bold shadow-xl shadow-slate-200 border-none">Crear Tablero</Button>
            </div>
          </form>
        </ModalContent>
      </Modal>

      {/* ─── RENAME BOARD MODAL ─── */}
      <Modal open={isRenameModalOpen} onOpenChange={setIsRenameModalOpen}>
        <ModalContent className="max-w-md p-8 rounded-[40px]">
          <ModalHeader className="mb-6">
            <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-[var(--color-brand-600)] mb-4 border border-slate-100">
              <Pencil size={32} />
            </div>
            <ModalTitle className="text-2xl font-black tracking-tight">Renombrar Tablero</ModalTitle>
          </ModalHeader>
          
          <form onSubmit={handleRenameBoard} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Nuevo nombre</label>
              <input type="text" value={newBoardName} onChange={(e) => setNewBoardName(e.target.value)} className="w-full h-14 bg-slate-50 border border-slate-100 rounded-2xl px-5 font-bold text-slate-700 focus:bg-white focus:border-[var(--color-brand-400)] focus:ring-4 focus:ring-[var(--color-brand-500)]/10 outline-none transition-all" autoFocus />
            </div>

            <div className="pt-4 flex gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsRenameModalOpen(false)} className="flex-1 h-14 rounded-2xl font-bold">Cancelar</Button>
              <Button type="submit" disabled={!newBoardName.trim()} className="flex-1 h-14 rounded-2xl bg-[var(--text-primary)] hover:bg-[#0c1a2e] text-white font-bold shadow-xl shadow-slate-200 border-none">Guardar Cambios</Button>
            </div>
          </form>
        </ModalContent>
      </Modal>

      <CardDetailModal 
        isOpen={!!selectedCard} 
        onClose={() => setSelectedCard(null)} 
        card={selectedCard}
      />
    </div>
  );
}
