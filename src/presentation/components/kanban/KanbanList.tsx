import { Droppable, type DraggableProvidedDragHandleProps } from '@hello-pangea/dnd';
import type { KanbanList as KanbanListType, KanbanCard as KanbanCardType } from '@domain/entities/kanban';
import { KanbanCard } from './KanbanCard';
import { MoreHorizontal, Plus } from 'lucide-react';
import { cn } from '@shared/utils';
import { Button } from '../ui/Button';
import type { TeamMember } from '@presentation/mocks/mockData';

interface KanbanListProps {
  list: KanbanListType;
  onCardClick: (card: KanbanCardType) => void;
  onAddCard: (listId: string) => void;
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
  /** List of members to resolve card members. Falls back to mock data if not provided. */
  membersList?: TeamMember[];
}

export function KanbanList({ list, onCardClick, onAddCard, dragHandleProps, membersList }: KanbanListProps) {
  return (
    <div className="flex flex-col w-[280px] shrink-0 h-full max-h-full">
      {/* Header - now acts as the drag handle for the column */}
      <div 
        {...dragHandleProps}
        className="flex items-center justify-between px-2 py-3 shrink-0 cursor-grab active:cursor-grabbing"
      >
        <h3 className="font-extrabold text-[var(--text-primary)] text-sm px-2">
          {list.title} 
          <span className="text-[var(--text-muted)] font-medium ml-2">{list.cards.length}</span>
        </h3>
        <Button variant="ghost" className="h-8 w-8 p-0 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:text-[var(--text-primary)]">
          <MoreHorizontal size={18} />
        </Button>
      </div>

      {/* Droppable Area */}
      <Droppable droppableId={list.id} type="card">
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              "flex-1 overflow-y-auto overflow-x-hidden p-2.5 rounded-[var(--radius-lg)] flex flex-col gap-3 min-h-[150px] transition-colors scrollbar-none",
              snapshot.isDraggingOver ? "bg-[var(--surface-subtle)]" : "bg-[var(--surface-subtle)]/40"
            )}
          >
            {list.cards.map((card, index) => (
              <KanbanCard 
                key={card.id} 
                card={card} 
                index={index} 
                onClick={onCardClick} 
                membersList={membersList}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {/* Footer / Add Card */}
      <div className="p-1 shrink-0 mt-2">
        <Button 
          variant="ghost"
          onClick={() => onAddCard(list.id)}
          className="w-full flex items-center justify-start gap-2 px-3 py-2 h-auto text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] rounded-[var(--radius-md)] group"
        >
          <div className="p-0.5 rounded-[var(--radius-xs)] group-hover:bg-[var(--surface-base)] transition-colors">
            <Plus size={16} />
          </div>
          Añadir tarjeta
        </Button>
      </div>
    </div>
  );
}
