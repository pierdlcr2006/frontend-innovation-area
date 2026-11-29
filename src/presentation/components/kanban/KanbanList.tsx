import { useState } from 'react';
import { Input } from '../ui/Input';
import { Droppable, type DraggableProvidedDragHandleProps } from '@hello-pangea/dnd';
import type { KanbanList as KanbanListType, KanbanCard as KanbanCardType } from '@domain/entities/kanban';
import { KanbanCard } from './KanbanCard';
import { MoreHorizontal, Plus } from 'lucide-react';
import { cn } from '@shared/utils';
import { Button } from '../ui/Button';
import type { TeamMember } from '@presentation/mocks/mockData';

interface KanbanListProps {
  list: KanbanListType;
  onEdit: (card: KanbanCardType) => void;
  filtered: boolean;
  onRename: () => void;
  onDelete?: () => void;
  tone: string;
  onCardClick: (card: KanbanCardType) => void;
  onAddCard: (listId: string, title: string) => void;
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
  /** List of members to resolve card members. Falls back to mock data if not provided. */
  membersList?: TeamMember[];
}

export function KanbanList({ list, onCardClick, onEdit, filtered, onRename, onDelete, tone, onAddCard, dragHandleProps, membersList }: KanbanListProps) {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-[var(--radius-lg)] bg-[var(--surface-subtle)]">
      {/* Header - now acts as the drag handle for the column */}
      <div 
        {...dragHandleProps}
        className={cn("flex items-center justify-between px-2 py-2 shrink-0 cursor-grab active:cursor-grabbing", tone)}
      >
        <h3 className="font-extrabold text-[var(--text-primary)] text-sm px-2">
          {list.title} 
          <span className="text-[var(--text-muted)] font-medium ml-2">{list.cards.length}</span>
        </h3>

        <details className="relative">
          <summary aria-label={`Opciones de columna ${list.title}`} className="grid size-8 cursor-pointer list-none place-items-center">
            <MoreHorizontal size={16} aria-hidden="true" />
          </summary>
          <div className="relative z-10 rounded-md bg-[var(--surface-base)] p-1">
            <Button type="button" variant="ghost" size="sm" onClick={(event) => {
              event.currentTarget.closest('details')?.removeAttribute('open');
              onRename();
            }} className="normal-case">Renombrar</Button>
            <Button type="button" variant="ghost" size="sm" disabled={!onDelete} title={onDelete ? undefined : 'Mueve las tareas antes de eliminar la columna'}
              onClick={onDelete} className="normal-case">Eliminar columna</Button>
          </div>
        </details>
      </div>

      {/* El tablero es el contenedor de scroll de todas las tarjetas durante el arrastre. */}
      <Droppable droppableId={list.id} type="card" isDropDisabled={filtered}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              "flex min-h-20 flex-1 flex-col gap-2 p-2 transition-colors",
              snapshot.isDraggingOver ? "bg-[var(--surface-subtle)]" : "bg-[var(--surface-subtle)]/40"
            )}
          >
            {list.cards.map((card, index) => (
              <KanbanCard 
                key={card.id} 
                card={card} 
                index={index} 
                onClick={onCardClick}
                onEdit={onEdit}
                filtered={filtered}
                membersList={membersList}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {/* Footer / Add Card */}
      <div className="p-1 shrink-0 mt-2">
        {adding ? (
          <form className="space-y-2 p-2" onSubmit={(event) => {
            event.preventDefault();
            if (!title.trim()) return;
            onAddCard(list.id, title.trim());
            setTitle('');
            setAdding(false);
          }}>
            <Input autoFocus required aria-label="Título de la tarjeta" value={title} onChange={(event) => setTitle(event.target.value)} />
            <div className="flex flex-wrap gap-1">
              <Button type="submit" variant="navy" size="sm" disabled={!title.trim()} className="normal-case">Crear tarjeta</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => { setAdding(false); setTitle(''); }} className="normal-case">Cancelar</Button>
            </div>
          </form>
        ) : (
        <Button 
          variant="ghost"
          onClick={() => setAdding(true)}
          className="w-full flex items-center justify-start gap-2 px-3 py-2 h-auto text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] rounded-[var(--radius-md)] group"
        >
          <div className="p-0.5 rounded-[var(--radius-xs)] group-hover:bg-[var(--surface-base)] transition-colors">
            <Plus size={16} />
          </div>
          Añadir tarjeta
        </Button>
        )}
      </div>
    </div>
  );
}
