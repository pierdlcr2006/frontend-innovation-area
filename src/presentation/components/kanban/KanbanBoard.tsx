import { useState, type Dispatch, type SetStateAction } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import type { KanbanBoard as KanbanBoardType, KanbanCard } from '@domain/entities/kanban';
import { KanbanList } from './KanbanList';
import { Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { MOCK_TEAM_MEMBERS, type TeamMember } from '@presentation/mocks/mockData';
import { SearchInput } from '../ui/SearchInput';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { KanbanTaskEditor } from './KanbanTaskEditor';

const columnTones = ['bg-[var(--color-warning-bg)]', 'bg-[var(--color-info-bg)]', 'bg-[var(--color-danger-bg)]', 'bg-[var(--color-success-bg)]'];

interface KanbanBoardProps {
  board: KanbanBoardType;
  setBoard: Dispatch<SetStateAction<KanbanBoardType>>;
  onCardClick: (card: KanbanCard) => void;
  /** List of members to resolve card members. Falls back to mock data if not provided. */
  membersList?: TeamMember[];
}

export function KanbanBoard({ board, setBoard, onCardClick, membersList }: KanbanBoardProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [jump, setJump] = useState('');
  const [editingId, setEditingId] = useState<string>();
  const editingList = board.lists.find((list) => list.cards.some((card) => card.id === editingId));
  const editingCard = editingList?.cards.find((card) => card.id === editingId);
  const search = query.trim().toLocaleLowerCase('es');
  const filtered = Boolean(search || filter !== 'all');
  const [isAddingList, setIsAddingList] = useState(false);
  const [renamingListId, setRenamingListId] = useState<string>();
  const [newListTitle, setNewListTitle] = useState('');

  const handleAddNewList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;

    const newList = {
      id: `list-${Date.now()}`,
      title: newListTitle.trim(),
      cards: []
    };

    setBoard(prev => ({
      ...prev, lists: renamingListId ? prev.lists.map((list) => list.id === renamingListId ? { ...list, title: newList.title } : list) : [...prev.lists, newList],
    }));
    setRenamingListId(undefined);
    setNewListTitle('');
    setIsAddingList(false);
  };

  const onDragEnd = (result: DropResult) => {
    const { destination, source, type } = result;

    if (!destination || filtered) return;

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
    const sourceIndex = sourceCards.findIndex((card) => card.id === result.draggableId);
    if (sourceIndex < 0) return;
    const [movedCard] = sourceCards.splice(sourceIndex, 1);
    const insert = (cards: KanbanCard[]) => {
      const next = cards.filter((card) => !card.archived)[destination.index];
      cards.splice(next ? cards.indexOf(next) : cards.length, 0, movedCard);
    };

    if (source.droppableId === destination.droppableId) {
      insert(sourceCards);
      newLists[sourceListIndex] = { ...sourceList, cards: sourceCards };
    } else {
      const destCards = [...destList.cards];
      insert(destCards);
      newLists[sourceListIndex] = { ...sourceList, cards: sourceCards };
      newLists[destListIndex] = { ...destList, cards: destCards };
    }

    setBoard({ ...board, lists: newLists });
  };

  const handleAddCard = (listId: string, title: string) => {
    const newCard: KanbanCard = {
      id: `new-card-${Date.now()}`,
      title,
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
      <div className="flex min-h-0 w-full flex-1 flex-col bg-[var(--surface-base)] lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="min-w-40 flex-1">
              <SearchInput aria-label="Buscar tarea" placeholder="Buscar tarea…" value={query}
                onChange={(event) => setQuery(event.target.value)} onClear={() => setQuery('')} />
            </div>
            <div className="w-40">
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger aria-label="Filtros"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las tareas</SelectItem>
                  <SelectItem value="assigned">Con responsable</SelectItem>
                  <SelectItem value="overdue">Vencidas</SelectItem>
                  <SelectItem value="completed">Completadas</SelectItem>
                  <SelectItem value="archived">Archivadas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {board.lists.length > 1 && (
              <div className="w-40">
                <Select value={jump} onValueChange={(id) => {
                  document.getElementById(`kanban-column-${id}`)?.scrollIntoView({ block: 'nearest', inline: 'start' });
                  setJump('');
                }}>
                  <SelectTrigger aria-label="Ir a columna"><SelectValue placeholder="Ir a columna" /></SelectTrigger>
                  <SelectContent>{board.lists.map((list) => <SelectItem key={list.id} value={list.id}>{list.title}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
            <Button type="button" variant="navy" size="sm" onClick={() => { setRenamingListId(undefined); setNewListTitle(''); setIsAddingList(true); }}
              className="mentor-raised-action mentor-raised-action--navy normal-case tracking-normal">
              <Plus size={16} aria-hidden="true" /> Añadir columna
            </Button>
          </div>
          {filtered && <p className="mb-2 text-xs text-[var(--text-muted)]">Quita la búsqueda y los filtros para arrastrar tarjetas.</p>}
          {isAddingList && (
            <form onSubmit={handleAddNewList} className="mb-3 flex flex-wrap items-center gap-2">
              <div className="min-w-40 flex-1"><Input autoFocus required aria-label="Nombre de la columna" placeholder="Nombre de la columna"
                value={newListTitle} onChange={(event) => setNewListTitle(event.target.value)} /></div>
              <Button type="button" variant="ghost" size="sm" onClick={() => { setIsAddingList(false); setNewListTitle(''); }}>Cancelar</Button>
              <Button type="submit" variant="navy" size="sm" disabled={!newListTitle.trim()}>Guardar columna</Button>
            </form>
          )}
        <Droppable droppableId="board" type="column" direction="horizontal" isDropDisabled={filtered}>
          {(provided) => (
            <div 
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="min-h-0 w-full overflow-auto pb-3"
            >
              <div className="flex min-w-full gap-2 items-start">
                {board.lists.map((list, index) => (
                  <Draggable key={list.id} draggableId={list.id} index={index} isDragDisabled={filtered}>
                    {(dragProvided) => (
                      <div
                        {...dragProvided.draggableProps}
                        ref={dragProvided.innerRef}
                        id={`kanban-column-${list.id}`}
                        className="min-w-44 max-w-72 flex-[0_0_calc((100%-1.5rem)/4)]"
                      >
                        <KanbanList 
                          list={{ ...list, cards: list.cards.filter((card) =>
                            (filter === 'archived' ? card.archived : !card.archived) &&
                            (!search || card.title.toLocaleLowerCase('es').includes(search)) &&
                            (filter === 'all' || filter === 'archived' || (filter === 'assigned' && card.members.length > 0) ||
                              (filter === 'overdue' && card.isOverdue && !card.isCompleted) ||
                              (filter === 'completed' && card.isCompleted))) }}
                          onRename={() => { setRenamingListId(list.id); setNewListTitle(list.title); setIsAddingList(true); }}
                          onDelete={list.cards.length === 0 ? () => setBoard((current) => ({
                            ...current, lists: current.lists.filter((column) => column.id !== list.id || column.cards.length > 0),
                          })) : undefined}
                          tone={columnTones[index % columnTones.length]}
                          filtered={filtered}
                          onEdit={(card) => setEditingId(card.id)}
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

              </div>
            </div>
          )}
        </Droppable>

        </div>
        {editingCard && editingList && (
          <KanbanTaskEditor key={editingCard.id} card={editingCard} lists={board.lists} listId={editingList.id}
            members={membersList ?? MOCK_TEAM_MEMBERS} onClose={() => setEditingId(undefined)}
            onSave={(updated, destination) => {
              setBoard((current) => ({
                ...current,
                lists: current.lists.map((list) => {
                  if (list.id === editingList.id && list.id === destination) {
                    return { ...list, cards: list.cards.map((card) => card.id === updated.id ? updated : card) };
                  }
                  if (list.id === editingList.id) return { ...list, cards: list.cards.filter((card) => card.id !== updated.id) };
                  if (list.id === destination) return { ...list, cards: [...list.cards, updated] };
                  return list;
                }),
              }));
              setEditingId(undefined);
            }} />
        )}
      </div>
    </DragDropContext>
  );
}

