import { MoreVertical, Columns, Pencil, Trash2, Star } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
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
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMenuToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(!isMenuOpen);
  };

  useEffect(() => {
    const handleClick = () => setIsMenuOpen(false);
    if (isMenuOpen) document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [isMenuOpen]);

  useGSAP(() => {
    if (isMenuOpen) {
      gsap.fromTo(menuRef.current,
        { opacity: 0, y: 10, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.15, ease: 'power2.out' }
      );
    }
  }, { dependencies: [isMenuOpen] });

  return (
    <div 
      ref={cardRef}
      onClick={onClick}
      className="group bg-[var(--surface-base)] rounded-[32px] p-6 border border-[var(--border-subtle)] shadow-[var(--shadow-xs)] hover:shadow-[var(--shadow-elevated)] transition-all duration-300 cursor-pointer relative flex flex-col gap-4"
    >
      <div className="flex items-start justify-between">
        <div className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300",
          board.isFavorite ? "bg-[var(--color-warning-bg)] text-[var(--color-warning)]" : "bg-[var(--surface-subtle)] text-[var(--text-muted)] group-hover:bg-[var(--color-brand-50)] group-hover:text-[var(--color-brand-600)]"
        )}>
          <Columns size={28} strokeWidth={1.5} />
        </div>
 
        <div className="flex items-center gap-1">
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
            className={cn(
              "p-2 rounded-xl transition-all",
              board.isFavorite ? "text-[var(--color-warning)] opacity-100" : "text-[var(--text-disabled)] opacity-0 group-hover:opacity-100 hover:bg-[var(--surface-subtle)]"
            )}
          >
            <Star size={18} fill={board.isFavorite ? "currentColor" : "none"} />
          </button>
          
          <div className="relative">
            <button 
              onClick={handleMenuToggle}
              className="p-2 rounded-xl text-[var(--text-disabled)] hover:text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] transition-all opacity-0 group-hover:opacity-100"
            >
              <MoreVertical size={18} />
            </button>
 
            {isMenuOpen && (
              <div 
                ref={menuRef}
                className="absolute right-0 mt-2 w-48 bg-[var(--surface-base)] rounded-2xl shadow-[var(--shadow-elevated)] border border-[var(--border-subtle)] py-2 z-50 text-left"
                onClick={(e) => e.stopPropagation()}
              >
                <button 
                  onClick={() => { setIsMenuOpen(false); onRename(); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] transition-colors"
                >
                  <Pencil size={14} className="text-[var(--text-muted)]" />
                  Renombrar
                </button>
                <div className="h-px bg-[var(--border-subtle)] my-1" />
                <button 
                  onClick={() => { setIsMenuOpen(false); onDelete(); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)] transition-colors"
                >
                  <Trash2 size={14} className="text-[var(--color-danger)]" />
                  Eliminar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
 
      <div className="mt-auto">
        <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight group-hover:text-[var(--color-brand-600)] transition-colors line-clamp-1">
          {board.title}
        </h3>
        <p className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest mt-1">
          TABLERO
        </p>
      </div>
    </div>
  );
}
