import { createPortal } from 'react-dom';
import { Draggable } from '@hello-pangea/dnd';
import type { KanbanCard as KanbanCardType } from '@domain/entities/kanban';
import { MessageSquare, Paperclip, CheckSquare, Clock, AlignLeft, MoreHorizontal, Pencil } from 'lucide-react';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { cn } from '@shared/utils';
import { MOCK_TEAM_MEMBERS, type TeamMember } from '@presentation/mocks/mockData';

interface KanbanCardProps {
  card: KanbanCardType;
  index: number;
  onEdit: (card: KanbanCardType) => void;
  filtered: boolean;
  onClick: (card: KanbanCardType) => void;
  /** 
   * List of members to resolve card members.
   * Falls back to mock data if not provided, for CDI DiariosPage compatibility.
   */
  membersList?: TeamMember[];
}

export function KanbanCard({ card, index, onClick, onEdit, filtered, membersList }: KanbanCardProps) {
  // Calculate checklist progress if any
  const totalChecklistItems = card.checklists?.reduce((acc, cl) => acc + cl.items.length, 0) || 0;
  const completedChecklistItems = card.checklists?.reduce((acc, cl) => acc + cl.items.filter(i => i.isCompleted).length, 0) || 0;
  const isChecklistComplete = totalChecklistItems > 0 && completedChecklistItems === totalChecklistItems;

  return (
    <Draggable draggableId={card.id} index={index} isDragDisabled={filtered}>
      {(provided, snapshot) => {
        const cardContent = (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            onClick={() => onClick(card)}
            style={{
              ...provided.draggableProps.style,
            }}
            className={cn(
              "bg-[var(--surface-base)] rounded-[var(--radius-md)] p-2.5 shadow-[var(--shadow-xs)] border border-[var(--border-subtle)] hover:shadow-[var(--shadow-elevated)] hover:-translate-y-0.5 transition-all select-none flex flex-col gap-2 group cursor-pointer",
              snapshot.isDragging && "shadow-[var(--shadow-modal)] border-[var(--color-info)] z-[9999] opacity-95 transition-none !cursor-grabbing",
              card.isCompleted && "opacity-80"
            )}
          >
            {/* Labels */}
            {card.labels && card.labels.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {card.labels.map(label => (
                  <div
                    key={label.id}
                    className="max-w-full truncate rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{ backgroundColor: label.bgColor, color: label.color }}
                    title={label.name}
                  >{label.name}</div>
                ))}
              </div>
            )}

            <div className="flex items-start justify-between gap-1">
            {/* Title */}
            <h4 className={cn(
              "text-sm font-bold text-[var(--text-primary)] leading-tight tracking-tight",
              card.isCompleted && "line-through text-[var(--text-muted)]"
            )}>
              {card.title}
            </h4>
            <details className="relative shrink-0" onClick={(event) => {
              event.stopPropagation();
              if ((event.target as Element).closest('button')) event.currentTarget.open = false;
            }} onKeyDown={(event) => {
              if (event.key === 'Escape' && event.currentTarget.open) {
                event.currentTarget.open = false;
                event.currentTarget.querySelector('summary')?.focus();
              }
            }}>
              <summary aria-label={`Opciones de ${card.title}`} className="grid size-7 cursor-pointer list-none place-items-center rounded-md hover:bg-[var(--surface-subtle)] [&::-webkit-details-marker]:hidden">
                <MoreHorizontal size={17} aria-hidden="true" />
              </summary>
              <div className="absolute right-0 z-20 rounded-md border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-card)]">
                <Button type="button" variant="ghost" size="sm" onClick={() => onEdit(card)} className="normal-case tracking-normal">
                  <Pencil size={14} aria-hidden="true" /> Editar
                </Button>
              </div>
            </details>
            </div>

            {/* Metadata Row */}
            <div className="flex items-center flex-wrap gap-x-3 gap-y-2 mt-1">
              {/* Description Icon */}
              {card.description && (
                <AlignLeft size={14} className="text-[var(--text-muted)]" />
              )}

              {/* Attachments */}
              {card.attachments && card.attachments.length > 0 && (
                <div className="flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
                  <Paperclip size={14} />
                  <span>{card.attachments.length}</span>
                </div>
              )}

              {/* Comments */}
              {card.comments && card.comments.length > 0 && (
                <div className="flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
                  <MessageSquare size={14} />
                  <span>{card.comments.length}</span>
                </div>
              )}
              
              {/* Checklist Badge */}
              {totalChecklistItems > 0 && (
                <div className={cn(
                  "flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-[var(--radius-sm)] transition-colors",
                  isChecklistComplete 
                    ? "bg-[var(--color-success)] text-[var(--text-inverse)]" 
                    : "text-[var(--text-muted)] hover:bg-[var(--surface-subtle)]"
                )}>
                  <CheckSquare size={14} />
                  <span>{completedChecklistItems}/{totalChecklistItems}</span>
                </div>
              )}

              {/* Due Date Badge */}
              {card.dueDate && (
                <div className={cn(
                  "flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-[var(--radius-sm)]",
                  card.isCompleted ? "bg-[var(--color-success)] text-[var(--text-inverse)]" :
                  card.isOverdue ? "bg-[var(--color-danger)] text-[var(--text-inverse)]" : 
                  "bg-[var(--color-info-bg)] text-[var(--color-info)]"
                )}>
                  <Clock size={14} />
                  <span>{new Date(card.dueDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short'})}</span>
                </div>
              )}
            </div>

            {/* Bottom Row: Members (Right Aligned) */}
            <div className="flex justify-end empty:hidden">
              {card.members && card.members.length > 0 && (
                <div className="flex items-center -space-x-2">
                  {card.members.slice(0, 3).map((memberId) => {
                    const resolvedMembers = membersList || MOCK_TEAM_MEMBERS;
                    const member = resolvedMembers.find(m => m.id === memberId);
                    if (!member) return null;
                    return (
                      <Avatar 
                        key={member.id}
                        src={member.avatar} 
                        fallback={member.name.substring(0,2)} 
                        className="w-7 h-7 border-2 border-[var(--surface-base)] shadow-sm"
                      />
                    );
                  })}
                  {card.members.length > 3 && (
                    <div className="w-7 h-7 rounded-full bg-[var(--surface-subtle)] border-2 border-[var(--surface-base)] flex items-center justify-center text-xs font-bold text-[var(--text-muted)]">
                      +{card.members.length - 3}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );

        if (snapshot.isDragging) {
          return createPortal(cardContent, document.body);
        }

        return cardContent;
      }}
    </Draggable>
  );
}
