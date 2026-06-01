import { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import type { KanbanBoard as KanbanBoardType, KanbanCard } from '@domain/entities/kanban';
import { KanbanList } from './KanbanList';
import { Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import type { TeamMember } from '@presentation/mocks/mockData';

interface KanbanBoardProps {
  initialBoard: KanbanBoardType;
  onCardClick: (card: KanbanCard) => void;
  /** List of members to resolve card members. Falls back to mock data if not provided. */
  membersList?: TeamMember[];
}

export function KanbanBoard({ initialBoard, onCardClick, membersList }: KanbanBoardProps) {
  const [board, setBoard] = useState<KanbanBoardType>(initialBoard);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');

  const handleAddNewList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;

    const newList = {
      id: `list-${Date.now()}`,
      title: newListTitle,
      cards: []
    };

    setBoard(prev => ({ ...prev, lists: [...prev.lists, newList] }));
    setNewListTitle('');
    setIsAddingList(false);
  };

  const onDragEnd = (result: DropResult) => {
    const { destination, source, type } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // Handle column reordering
    if (type === 'column') {
      const newLists = Array.from(board.lists);
      const [removed] = newLists.splice(source.index, 1);
      newLists.splice(destination.index, 0, removed);
      setBoard({ ...board, lists: newLists });
      return;
    }

    // Handle card moving (standard logic)
    const sourceList = board.lists.find(l => l.id === source.droppableId);
    const destList = board.lists.find(l => l.id === destination.droppableId);

    if (!sourceList || !destList) return;

    const newLists = [...board.lists];
    const sourceListIndex = newLists.findIndex(l => l.id === source.droppableId);
    const destListIndex = newLists.findIndex(l => l.id === destination.droppableId);

    const sourceCards = [...sourceList.cards];
    const [movedCard] = sourceCards.splice(source.index, 1);

    if (source.droppableId === destination.droppableId) {
      sourceCards.splice(destination.index, 0, movedCard);
      newLists[sourceListIndex] = { ...sourceList, cards: sourceCards };
    } else {
      const destCards = [...destList.cards];
      destCards.splice(destination.index, 0, movedCard);
      newLists[sourceListIndex] = { ...sourceList, cards: sourceCards };
      newLists[destListIndex] = { ...destList, cards: destCards };
    }

    setBoard({ ...board, lists: newLists });
  };

  const handleAddCard = (listId: string) => {
    const newCard: KanbanCard = {
      id: `new-card-${Date.now()}`,
      title: 'Nueva Tarea',
      labels: [],
      checklists: [],
      comments: [],
      attachments: [],
      members: []
    };

    setBoard(prev => {
      const newLists = prev.lists.map(list => {
        if (list.id === listId) {
          return { ...list, cards: [...list.cards, newCard] };
        }
        return list;
      });
      return { ...prev, lists: newLists };
    });
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="h-full w-full relative bg-[var(--surface-dark)] rounded-[var(--radius-xl)] flex flex-col overflow-hidden">
        {/* Subtle Grid Overlay */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(var(--color-accent-400) 1px, transparent 1px)', backgroundSize: '32px 32px' }} 
         />

        <Droppable droppableId="board" type="column" direction="horizontal">
          {(provided) => (
            <div 
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="h-full w-full overflow-x-auto overflow-y-hidden custom-scrollbar relative z-10"
            >
              <div className="flex min-h-full w-fit gap-6 p-8 items-start">
                {board.lists.map((list, index) => (
                  <Draggable key={list.id} draggableId={list.id} index={index}>
                    {(dragProvided) => (
                      <div
                        {...dragProvided.draggableProps}
                        ref={dragProvided.innerRef}
                        className="h-full"
                      >
                        <KanbanList 
                          list={list} 
                          dragHandleProps={dragProvided.dragHandleProps}
                          onCardClick={onCardClick} 
                          onAddCard={handleAddCard}
                          membersList={membersList}
                        />
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}

                {/* Add List Area */}
                <div className="shrink-0 w-[280px]">
                  {isAddingList ? (
                    <div className="bg-[var(--surface-base)] rounded-[var(--radius-lg)] p-3 border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
                      <form onSubmit={handleAddNewList} className="flex flex-col gap-3">
                        <Input
                          type="text"
                          value={newListTitle}
                          onChange={(e) => setNewListTitle(e.target.value)}
                          placeholder="Nombre de la lista..."
                          className="w-full h-10 px-3 bg-[var(--surface-subtle)] border border-[var(--border-default)] rounded-[var(--radius-md)] text-sm font-bold text-[var(--text-primary)] focus:bg-[var(--surface-base)] focus:border-[var(--color-brand-400)] focus:ring-4 focus:ring-[var(--color-brand-500)]/10 outline-none transition-all placeholder:font-normal"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <Button type="button" variant="ghost" onClick={() => { setIsAddingList(false); setNewListTitle(''); }} className="flex-1 h-9 text-xs">Cancelar</Button>
                          <Button type="submit" disabled={!newListTitle.trim()} className="flex-1 h-9 text-xs">Guardar</Button>
                        </div>
                      </form>
                    </div>
                  ) : (
                    <Button 
                      variant="ghost"
                      onClick={() => setIsAddingList(true)}
                      className="w-full flex items-center justify-start gap-3 p-4 h-auto rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--text-inverse)]/20 text-[var(--text-inverse)]/50 font-black text-sm hover:border-[var(--text-inverse)]/40 hover:text-[var(--text-inverse)]/80 hover:bg-[var(--text-inverse)]/5 transition-all group"
                    >
                      <div className="p-1 rounded-[var(--radius-sm)] bg-[var(--text-inverse)]/10 group-hover:bg-[var(--text-inverse)]/20 transition-colors">
                        <Plus size={18} />
                      </div>
                      <span>Añadir otra lista</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </Droppable>

      </div>
    </DragDropContext>
  );
}

