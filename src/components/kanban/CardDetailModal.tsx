import { Modal, ModalContent } from '../ui/Modal';
import type { KanbanCard } from '../../types/kanban';
import { X, AlignLeft, CheckSquare, Clock, Paperclip, Tag, Users } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { MOCK_TEAM_MEMBERS } from '../../lib/mockData';
import { Button } from '../ui/Button';

interface CardDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: KanbanCard | null;
  listTitle?: string;
}

export function CardDetailModal({ isOpen, onClose, card, listTitle }: CardDetailModalProps) {
  if (!card) return null;

  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <ModalContent className="max-w-3xl w-full p-0 overflow-hidden bg-slate-50">
        <div className="flex flex-col h-full max-h-[85vh]">
          
          {/* Header */}
          <div className="flex items-start justify-between p-6 bg-white border-b border-slate-100 shrink-0 relative">
            <div className="pr-10">
              <h2 className="text-xl font-black text-[var(--text-primary)] mb-1">{card.title}</h2>
              <p className="text-sm font-medium text-[var(--text-muted)]">
                en la lista <span className="underline cursor-pointer">{listTitle}</span>
              </p>
            </div>
            <Button 
              variant="ghost" 
              onClick={onClose} 
              className="h-9 w-9 p-0 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors absolute top-4 right-4"
            >
              <X size={20} />
            </Button>
          </div>

          {/* Body */}
          <div className="flex flex-col md:flex-row flex-1 overflow-y-auto">
            
            {/* Main Column */}
            <div className="flex-1 p-6 flex flex-col gap-8">
              
              {/* Meta data row (Labels, Members, Due Date) */}
              <div className="flex flex-wrap gap-6">
                {card.members && card.members.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">Miembros</h4>
                    <div className="flex items-center -space-x-2">
                      {card.members.map(mId => {
                        const m = MOCK_TEAM_MEMBERS.find(member => member.id === mId);
                        if (!m) return null;
                        return <Avatar key={m.id} src={m.avatar} fallback={m.name.substring(0,2)} className="w-8 h-8 border-2 border-white ring-2 ring-transparent hover:ring-[var(--color-brand-300)] transition-all cursor-pointer" />;
                      })}
                      <Button variant="ghost" className="w-8 h-8 p-0 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 border-2 border-white ml-2 transition-colors">
                        <span className="text-lg leading-none mb-1">+</span>
                      </Button>
                    </div>
                  </div>
                )}

                {card.labels && card.labels.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">Etiquetas</h4>
                    <div className="flex flex-wrap gap-2">
                      {card.labels.map(l => (
                        <span key={l.id} className="px-3 py-1 rounded text-xs font-bold" style={{ backgroundColor: l.bgColor, color: l.color }}>
                          {l.name}
                        </span>
                      ))}
                      <Button variant="ghost" className="w-8 h-8 p-0 rounded bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 transition-colors">
                        <span className="text-lg leading-none mb-1">+</span>
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <div className="flex items-center gap-3 mb-4 text-[var(--text-primary)]">
                  <AlignLeft size={20} />
                  <h3 className="text-lg font-bold">Descripción</h3>
                </div>
                <div className="pl-8">
                  {card.description ? (
                    <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{card.description}</p>
                  ) : (
                    <div className="p-4 bg-slate-100 rounded-lg text-sm text-slate-500 cursor-pointer hover:bg-slate-200 transition-colors">
                      Añade una descripción más detallada...
                    </div>
                  )}
                </div>
              </div>

              {/* Checklists */}
              {card.checklists?.map(checklist => {
                const completed = checklist.items.filter(i => i.isCompleted).length;
                const total = checklist.items.length;
                const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

                return (
                  <div key={checklist.id}>
                    <div className="flex items-center gap-3 mb-4 text-[var(--text-primary)]">
                      <CheckSquare size={20} />
                      <h3 className="text-lg font-bold">{checklist.title}</h3>
                    </div>
                    <div className="pl-8">
                      <div className="flex items-center gap-4 mb-4">
                        <span className="text-xs font-bold text-slate-500 w-8">{percentage}%</span>
                        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-[var(--color-success)] transition-all duration-300"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        {checklist.items.map(item => (
                          <div key={item.id} className="flex items-start gap-3 group">
                            <input 
                              type="checkbox" 
                              checked={item.isCompleted} 
                              readOnly
                              className="mt-1 w-4 h-4 rounded border-slate-300 text-[var(--color-brand-500)] focus:ring-[var(--color-brand-500)]"
                            />
                            <span className={`text-sm flex-1 ${item.isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                              {item.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}

            </div>

            {/* Side Column (Actions) */}
            <div className="w-full md:w-48 bg-white border-l border-slate-100 p-6 flex flex-col gap-6 shrink-0">
              
              <div>
                <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3">Añadir a la tarjeta</h4>
                <div className="flex flex-col gap-2">
                  <Button variant="ghost" className="justify-start h-9 px-3 w-full font-semibold text-xs gap-2 bg-slate-50 text-slate-600 hover:bg-slate-100">
                    <Users size={14} /> Miembros
                  </Button>
                  <Button variant="ghost" className="justify-start h-9 px-3 w-full font-semibold text-xs gap-2 bg-slate-50 text-slate-600 hover:bg-slate-100">
                    <Tag size={14} /> Etiquetas
                  </Button>
                  <Button variant="ghost" className="justify-start h-9 px-3 w-full font-semibold text-xs gap-2 bg-slate-50 text-slate-600 hover:bg-slate-100">
                    <CheckSquare size={14} /> Checklist
                  </Button>
                  <Button variant="ghost" className="justify-start h-9 px-3 w-full font-semibold text-xs gap-2 bg-slate-50 text-slate-600 hover:bg-slate-100">
                    <Clock size={14} /> Fechas
                  </Button>
                  <Button variant="ghost" className="justify-start h-9 px-3 w-full font-semibold text-xs gap-2 bg-slate-50 text-slate-600 hover:bg-slate-100">
                    <Paperclip size={14} /> Adjunto
                  </Button>
                </div>
              </div>

            </div>

          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}
