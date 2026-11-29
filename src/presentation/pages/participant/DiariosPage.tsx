import { container } from '@infrastructure/di/container';
import { useMyProjects } from '@presentation/hooks/projects/useMyProjects';
import { useProgressBoards } from '@presentation/hooks/progress/useProgressBoards';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import type { AdminProjectSummary } from '@domain';
import type { TeamMember } from '@presentation/mocks/mockData';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { ConfirmationModal } from '@presentation/components/ui/ConfirmationModal';
import { useEffect, useState, useMemo } from 'react';
import { LayoutTemplate, Plus, Pencil, Star } from 'lucide-react';
import { cn } from '@shared/utils';
import { Button } from '../../components/ui/Button.tsx';
import { Input } from '../../components/ui/Input.tsx';
import { Modal, ModalContent, ModalHeader, ModalTitle } from '../../components/ui/Modal.tsx';
import { KanbanBoard } from '../../components/kanban/KanbanBoard.tsx';
import { CardDetailModal } from '../../components/kanban/CardDetailModal.tsx';
import { BoardCard } from '../../components/kanban/BoardCard.tsx';
import type { KanbanBoard as KanbanBoardType, KanbanCard } from '@domain/entities/kanban';

import { PageWrapper } from '../../components/layout/PageWrapper.tsx';
import { SearchInput } from '../../components/ui/SearchInput.tsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/Select.tsx';

export function DiariosPage() {
  const user = useAuthStore((store) => store.session?.user);
  const { projects, isLoading } = useMyProjects();
  const [chosen, setChosen] = useState<string>();
  const project = projects.find(({ id }) => id === chosen) ?? projects[0];
  if (!project) return (
    <PageWrapper breadcrumbs={[{ label: 'Diarios', active: true }]}>
      {isLoading ? <Skeleton className="h-40 w-full" /> : <p>No tienes proyectos con tableros disponibles.</p>}
    </PageWrapper>
  );
  return <DiariosWorkspace key={`${user?.id}:${project.id}`} author={user} project={project} projects={projects} onSelect={setChosen} />;
}

function DiariosWorkspace({ author, project, projects, onSelect }: {
  author?: { id: string; fullName: string; permissions: string[] };
  project: AdminProjectSummary;
  projects: AdminProjectSummary[];
  onSelect: (projectId: string) => void;
}) {
  const selectedProjectId = project.id;
  const [currentView, setCurrentView] = useState<'grid' | 'kanban'>('grid');
  const [sidebarFilter, setSidebarFilter] = useState<'todos' | 'marcados'>('todos');
  const { boards, setBoards, loading, saving, error, reload } = useProgressBoards(project.id);
  const [canUpload, setCanUpload] = useState(false);
  const [members, setMembers] = useState<TeamMember[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    void container.projects.getById.execute(project.id, controller.signal).then(({ members: active }) => {
      if (controller.signal.aborted) return;
      setCanUpload(Boolean(author?.permissions.includes('PROJECT_DOCUMENT_MANAGE') &&
        (author.permissions.includes('PROJECT_APPROVE') || active.some((member) => member.active && member.role === 'OWNER' && member.userId === author.id))));
      setMembers(active.filter((member) => member.active).map((member) => ({
        id: member.userId, name: member.fullName, role: member.role, email: member.email, avatar: '',
      })));
    }).catch(() => {});
    return () => controller.abort();
  }, [project.id, author?.id, author?.permissions]);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Card State
  const [selectedCardId, setSelectedCardId] = useState<string>();
  
  // Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<KanbanBoardType | null>(null);
  const [editingBoard, setEditingBoard] = useState<KanbanBoardType | null>(null);

  const activeBoard = useMemo(() => boards.find(b => b.id === selectedBoardId), [boards, selectedBoardId]);

  const selectedList = activeBoard?.lists.find((list) => list.cards.some(({ id }) => id === selectedCardId));
  const selectedCard = selectedList?.cards.find(({ id }) => id === selectedCardId);

  // Filter boards by PROJECT, SIDEBAR FILTER, and SEARCH
  const filteredBoards = useMemo(() => {
    return boards.filter(b => {
      const matchesProject = !b.projectId || b.projectId === selectedProjectId;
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
    <div className="flex h-full w-full overflow-hidden bg-[var(--surface-base)]">
      {/* ─── MAIN AREA ─── */}
      <main className={cn(
        "flex-1 flex flex-col min-w-0 bg-[var(--surface-page)] overflow-x-hidden",
        currentView === 'grid' ? "overflow-y-auto custom-scrollbar bg-[var(--surface-base)]" : "overflow-y-hidden"
      )}>
        <PageWrapper
          title={currentView === 'kanban' ? activeBoard?.title : 'Diarios de progreso'}
          breadcrumbs={breadcrumbs as any}
          className={cn(currentView === 'kanban' && "h-full flex flex-col")}

        >
          {error && <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-[var(--color-danger)]">
            {error}<Button variant="outlined" size="sm" disabled={saving || loading} onClick={() => { setCurrentView('grid'); setSelectedBoardId(null); setSelectedCardId(undefined); reload(); }}>Recargar tableros</Button>
          </div>}
          {loading ? <Skeleton className="h-40 w-full" /> : currentView === 'grid' || !activeBoard ? (
            <div className="flex flex-col gap-4">
              {/* Horizontal Filter Bar */}
              <div className="bg-[var(--surface-base)] border border-[var(--border-subtle)] rounded-[var(--radius-xl)] p-3 flex flex-wrap items-center gap-3 shadow-[var(--shadow-xs)]">
                <div className="flex min-w-0 flex-wrap items-center gap-3">
                  {/* Project Selector Dropdown */}
                  <div className="w-full sm:w-60">
                    <Select value={selectedProjectId || ''} onValueChange={onSelect} disabled={saving}>
                      <SelectTrigger aria-label="Proyecto" className="h-11 rounded-full">
                        <SelectValue placeholder="Seleccionar proyecto" />
                      </SelectTrigger>
                      <SelectContent>
                        {projects.map((project) => (
                          <SelectItem key={project.id} value={project.id}>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-[var(--text-primary)]">{project.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Filter Pills (Todos / Marcados) */}
                  <div className="flex bg-[var(--surface-subtle)] p-1 rounded-[var(--radius-md)] shrink-0 self-start sm:self-auto">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-pressed={sidebarFilter === 'todos'}
                      onClick={() => setSidebarFilter('todos')}
                      className={cn(
                        "h-9 flex items-center gap-2 px-4 rounded-[var(--radius-sm)] text-sm normal-case tracking-normal",
                        sidebarFilter === 'todos'
                          ? "bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                      )}
                    >
                      <LayoutTemplate size={14} />
                      <span>Todos</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-pressed={sidebarFilter === 'marcados'}
                      onClick={() => setSidebarFilter('marcados')}
                      className={cn(
                        "h-9 flex items-center gap-2 px-4 rounded-[var(--radius-sm)] text-sm normal-case tracking-normal",
                        sidebarFilter === 'marcados'
                          ? "bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                      )}
                    >
                      <Star size={14} fill={sidebarFilter === 'marcados' ? "currentColor" : "none"} className={cn(sidebarFilter === 'marcados' ? "text-[var(--color-warning)]" : "")} />
                      <span>Marcados</span>
                    </Button>
                  </div>
                </div>

                {/* Search Input */}
                <div className="w-full min-w-0 flex-auto sm:w-auto sm:basis-52">
                  <SearchInput
                    aria-label="Buscar tablero"
                    placeholder="Buscar tablero..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onClear={() => setSearchQuery('')}
                  />
                </div>
                <Button type="button" variant="navy" size="sm" disabled={Boolean(error)} onClick={() => { setNewBoardName(''); setIsCreateModalOpen(true); }}
                  className="mentor-raised-action mentor-raised-action--navy ml-auto whitespace-nowrap normal-case tracking-normal">
                  <Plus size={17} aria-hidden="true" /> Crear tablero
                </Button>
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
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {filteredBoards.map(board => (
                    <BoardCard 
                      key={board.id}
                      board={board}
                      onClick={() => { setSelectedBoardId(board.id); setCurrentView('kanban'); }}
                      onRename={() => { setEditingBoard(board); setNewBoardName(board.title); setIsRenameModalOpen(true); }}
                      onDelete={() => setDeleteTarget(board)}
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
                board={activeBoard}
                membersList={members}
                setBoard={(update) => setBoards((current) => current.map((board) =>
                  board.id === selectedBoardId ? (typeof update === 'function' ? update(board) : update) : board))}
                onCardClick={(card) => setSelectedCardId(card.id)}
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
            <Input 
              label="Nombre del tablero"
              type="text" 
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              placeholder="Ej: Marketing, Desarrollo..."
              className="h-14 rounded-2xl bg-slate-50 border-slate-100 font-bold focus:bg-white placeholder:text-slate-300"
              autoFocus
            />

            <div className="pt-4 flex gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsCreateModalOpen(false)} className="flex-1 h-14 rounded-2xl font-bold">Cancelar</Button>
              <Button type="submit" disabled={!newBoardName.trim()} className="flex-1 h-14 rounded-2xl bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-white font-bold shadow-xl shadow-slate-200 border-none">Crear Tablero</Button>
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
            <Input 
              label="Nuevo nombre"
              type="text" 
              value={newBoardName} 
              onChange={(e) => setNewBoardName(e.target.value)} 
              className="h-14 rounded-2xl bg-slate-50 border-slate-100 font-bold focus:bg-white"
              autoFocus 
            />

            <div className="pt-4 flex gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsRenameModalOpen(false)} className="flex-1 h-14 rounded-2xl font-bold">Cancelar</Button>
              <Button type="submit" disabled={!newBoardName.trim()} className="flex-1 h-14 rounded-2xl bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-white font-bold shadow-xl shadow-slate-200 border-none">Guardar Cambios</Button>
            </div>
          </form>
        </ModalContent>
      </Modal>

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Eliminar tablero"
        description={`¿Deseas eliminar «${deleteTarget?.title ?? ''}» y sus tareas?`}
        confirmLabel="Eliminar"
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        onConfirm={() => {
          if (!deleteTarget) return;
          handleDeleteBoard(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />

      {selectedCard && selectedList && activeBoard && (
        <CardDetailModal key={selectedCard.id} card={selectedCard} listTitle={selectedList.title} author={author} membersList={members}
          projectId={project.id} lists={activeBoard.lists} listId={selectedList.id} canUpload={canUpload} isSaving={saving}
          onClose={() => setSelectedCardId(undefined)}
          onArchive={() => {
            setBoards((current) => current.map((board) => board.id !== activeBoard.id ? board : {
              ...board, lists: board.lists.map((list) => list.id !== selectedList.id ? list : {
                ...list, cards: list.cards.map((card) => card.id === selectedCard.id ? { ...card, archived: !card.archived } : card),
              }),
            }));
            setSelectedCardId(undefined);
          }}
          onSave={(updated, destination) => setBoards((current) => current.map((board) => board.id !== activeBoard.id ? board : {
            ...board, lists: board.lists.map((list) => {
              if (list.id === selectedList.id && list.id === destination) return { ...list, cards: list.cards.map((card) => card.id === updated.id ? updated : card) };
              if (list.id === selectedList.id) return { ...list, cards: list.cards.filter((card) => card.id !== updated.id) };
              if (list.id === destination) return { ...list, cards: [...list.cards, updated] };
              return list;
            }),
          }))}
          onUpdate={(update: (current: KanbanCard) => KanbanCard) => setBoards((current) => current.map((board) =>
            board.id !== activeBoard.id ? board : {
              ...board, lists: board.lists.map((list) => list.id !== selectedList.id ? list : {
                ...list, cards: list.cards.map((card) => card.id === selectedCard.id ? update(card) : card),
              }),
            }))} />
      )}
    </div>
  );
}
