import { ArrowRight, Columns, Pencil, Star, Trash2 } from 'lucide-react';
import { Card } from '@presentation/components/ui/Card';
import { Button } from '@presentation/components/ui/Button';
import { cn } from '@shared/utils';
import type { KanbanBoard } from '@domain/entities/kanban';

interface BoardCardProps {
  board: KanbanBoard;
  onClick: () => void;
  onRename: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}

export function BoardCard({ board, onClick, onRename, onDelete, onToggleFavorite }: BoardCardProps) {
  const lists = board.lists.slice(0, 3);

  return (
    <Card className="min-w-0 border border-[var(--border-default)] p-3 shadow-[var(--shadow-xs)]">
      <div className="grid min-h-36 grid-cols-3 gap-2 rounded-[var(--radius-lg)] bg-[var(--surface-subtle)] p-3 sm:min-h-44 sm:gap-3 sm:p-5">
        {lists.length === 0 ? (
          <p className="col-span-3 self-center text-center text-sm text-[var(--text-muted)]">Sin columnas todavía</p>
        ) : lists.map((list) => (
          <div key={list.id} className="min-w-0 space-y-2 rounded-[var(--radius-md)] bg-[var(--surface-base)] p-2 sm:p-3">
            <p className="truncate text-xs font-semibold text-[var(--text-secondary)]" title={list.title}>{list.title}</p>
            {list.cards.slice(0, 2).map((task) => (
              <div key={task.id} title={task.title}
                className="truncate rounded-[var(--radius-sm)] px-2 py-2 text-[10px] font-medium text-[var(--text-primary)]"
                style={{ backgroundColor: task.labels[0]?.bgColor ?? 'var(--surface-subtle)' }}>
                {task.title}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 px-1 pb-1">
        <span className={cn('grid size-9 shrink-0 place-items-center rounded-[var(--radius-md)]',
          board.isFavorite ? 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]' : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]')}>
          <Columns size={19} aria-hidden="true" />
        </span>
        <h3 className="min-w-0 flex-1 basis-24 break-words text-base font-bold">{board.title}</h3>
        <Button type="button" variant="ghost" size="sm" aria-label={`Marcar favorito: ${board.title}`}
          aria-pressed={Boolean(board.isFavorite)} onClick={onToggleFavorite}
          className={cn('size-9 !p-0', board.isFavorite && 'text-[var(--color-warning)]')}>
          <Star size={18} fill={board.isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
        </Button>
        <Button type="button" variant="navy" size="sm" aria-label={`Editar nombre de ${board.title}`} title="Editar nombre"
          onClick={onRename} className="mentor-raised-action mentor-raised-action--blue size-9 shrink-0 !p-0">
          <Pencil size={16} aria-hidden="true" />
        </Button>
        <Button type="button" variant="navy" size="sm" aria-label={`Eliminar ${board.title}`} title="Eliminar tablero"
          onClick={onDelete} className="mentor-raised-action mentor-raised-action--wine size-9 shrink-0 !p-0">
          <Trash2 size={16} aria-hidden="true" />
        </Button>
        <Button type="button" variant="navy" size="sm" aria-label={`Abrir tablero: ${board.title}`} onClick={onClick}
          className="mentor-raised-action mentor-raised-action--navy ml-auto shrink-0 whitespace-nowrap normal-case tracking-normal">
          Abrir tablero <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
