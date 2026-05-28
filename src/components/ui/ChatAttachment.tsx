import { Plus, Paperclip, Image as ImageIcon, FileText } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils.ts';

interface ChatAttachmentProps {
  onSelect?: (type: string) => void;
  className?: string;
}

/**
 * ChatAttachment — Reusable component for the "+" button and its menu.
 * Following CDI premium aesthetics with soft shadows and micro-animations.
 */
export function ChatAttachment({ onSelect, className }: ChatAttachmentProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={cn("relative shrink-0", className)} ref={menuRef}>
      {/* The "+" Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300",
          "bg-[var(--surface-subtle)] border border-[var(--border-default)] shadow-sm hover:shadow-[var(--shadow-card)]",
          isOpen ? "rotate-45 bg-[var(--surface-subtle)] border-[var(--border-accent)]" : "hover:bg-[var(--surface-subtle)]"
        )}
      >
        <Plus size={20} className={cn("text-[var(--text-muted)] transition-colors", isOpen && "text-[var(--color-brand-700)]")} />
      </button>

      {/* The Attachment Menu (Popover) */}
      {isOpen && (
        <div 
          className={cn(
            "absolute bottom-full left-0 mb-3 w-56 bg-[var(--surface-base)] rounded-2xl shadow-[var(--shadow-modal)]",
            "border border-[var(--border-subtle)] p-2 z-[100] animate-in fade-in slide-in-from-bottom-2 duration-200"
          )}
        >
          <AttachmentOption 
            icon={<Paperclip size={18} />} 
            label="Añadir fotos y archivos" 
            onClick={() => { onSelect?.('files'); setIsOpen(false); }}
          />
          <AttachmentOption 
            icon={<ImageIcon size={18} />} 
            label="Galería" 
            onClick={() => { onSelect?.('gallery'); setIsOpen(false); }}
          />
          <AttachmentOption 
            icon={<FileText size={18} />} 
            label="Documentos" 
            onClick={() => { onSelect?.('docs'); setIsOpen(false); }}
          />
        </div>
      )}
    </div>
  );
}

function AttachmentOption({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[var(--surface-subtle)] transition-colors text-left group"
    >
      <div className="w-8 h-8 rounded-lg bg-[var(--surface-subtle)] flex items-center justify-center text-[var(--text-muted)] group-hover:text-[var(--color-brand-700)] group-hover:bg-[var(--color-brand-100)]/50 transition-colors">
        {icon}
      </div>
      <span className="text-sm font-semibold text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
        {label}
      </span>
    </button>
  );
}
