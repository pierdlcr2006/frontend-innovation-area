import { container } from '@infrastructure/di/container';
import type { KanbanList, ProgressActivity } from '@domain/entities/kanban';
import { Download } from 'lucide-react';
import { SegmentedTabs } from '../ui/SegmentedTabs';
import { KanbanTaskEditor } from './KanbanTaskEditor';
import { useEffect, useState } from 'react';
import { CheckSquare, Paperclip, Pencil } from 'lucide-react';
import type { KanbanCard } from '@domain/entities/kanban';
import { MOCK_TEAM_MEMBERS, type TeamMember } from '@presentation/mocks/mockData';
import { Button } from '../ui/Button';
import { Checkbox } from '../ui/Checkbox';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '../ui/Modal';
import { Textarea } from '../ui/Textarea';

const dateFormat = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'America/Lima' });

export function CardDetailModal({ onClose, card, listTitle, membersList = MOCK_TEAM_MEMBERS, onUpdate, author, projectId, lists, listId, onSave, onArchive, canUpload, isSaving }: {
  onClose: () => void;
  card: KanbanCard;
  listTitle: string;
  membersList?: TeamMember[];
  onUpdate: (update: (current: KanbanCard) => KanbanCard) => void;
  projectId: string;
  lists: KanbanList[];
  listId: string;
  onSave: (card: KanbanCard, listId: string) => void;
  onArchive: () => void;
  canUpload: boolean;
  isSaving?: boolean;
  author?: { id: string; fullName: string };
}) {
  const [comment, setComment] = useState('');
  const [tab, setTab] = useState('summary');
  const [editing, setEditing] = useState(false);
  const [activity, setActivity] = useState<ProgressActivity[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [activityError, setActivityError] = useState('');
  const [attachmentError, setAttachmentError] = useState('');
  useEffect(() => {
    if (tab !== 'activity' || isSaving) return;
    const request = new AbortController();
    setLoadingActivity(true);
    setActivityError('');
    void container.progressBoards.activity.execute(projectId, card.id, request.signal)
      .then((items) => { if (!request.signal.aborted) setActivity(items); })
      .catch(() => { if (!request.signal.aborted) setActivityError('No se pudo cargar el historial de cambios.'); })
      .finally(() => { if (!request.signal.aborted) setLoadingActivity(false); });
    return () => request.abort();
  }, [card.id, projectId, tab, isSaving]);

  const download = async (name: string, documentId: string) => {
    setAttachmentError('');
    try {
      const blob = await container.progressBoards.download.execute(projectId, documentId);
      const href = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = href;
      link.download = name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(href), 1000);
    } catch {
      setAttachmentError('No se pudo descargar el adjunto.');
    }
  };
  const assigned = membersList.filter((member) => card.members.includes(member.id));
  const dueDate = card.dueDate && new Date(card.dueDate.length === 10 ? `${card.dueDate}T12:00:00-05:00` : card.dueDate);

  return (
    <Modal open onOpenChange={(open) => { if (!open) onClose(); }}>
      <ModalContent className="gap-3 p-4 sm:p-6">
        <ModalHeader className="pr-9">
          <ModalTitle className="break-words text-xl font-bold">{card.title}</ModalTitle>
          <ModalDescription className="sr-only">Detalle de la tarea</ModalDescription>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[var(--color-info-bg)] px-3 py-1 text-sm font-semibold text-[var(--text-primary)]">{listTitle}</span>
            <Button type="button" variant="navy" size="sm" onClick={() => setEditing(true)}
              className="mentor-raised-action mentor-raised-action--navy normal-case tracking-normal">
              <Pencil size={15} aria-hidden="true" /> Editar
            </Button>
          </div>
        </ModalHeader>
        <SegmentedTabs appearance="underline" ariaLabel="Detalle de tarea" value={tab} onChange={setTab}
          options={[{ value: 'summary', label: 'Resumen' }, { value: 'activity', label: 'Actividad' }]} />
        <div className="min-h-0 overflow-y-auto">
          <div className="grid gap-4 lg:flex lg:items-start">
            <div className="min-w-0 flex-1">
              {tab === 'summary' ? <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <div className="min-w-0 space-y-4">
          <section>
            <h3 className="mb-1 font-bold">Descripción</h3>
            <p className="whitespace-pre-wrap break-words text-sm text-[var(--text-secondary)]">{card.description || 'Sin descripción.'}</p>
          </section>
          {card.checklists.map((checklist) => {
            const complete = checklist.items.filter(({ isCompleted }) => isCompleted).length;
            return (
              <section key={checklist.id} className="space-y-2">
                <h3 className="flex items-center gap-2 font-bold"><CheckSquare size={17} /> {checklist.title} <span className="text-sm text-[var(--text-muted)]">{complete}/{checklist.items.length}</span></h3>
                {checklist.items.length > 0 && <progress className="h-2 w-full accent-[var(--color-success)]" aria-label={checklist.title} value={complete} max={checklist.items.length} />}
                {checklist.items.map((item) => (
                  <label key={item.id} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={item.isCompleted} onChange={(event) => {
                      const isCompleted = event.target.checked;
                      onUpdate((current) => ({ ...current, checklists: current.checklists.map((list) => list.id !== checklist.id ? list : {
                        ...list, items: list.items.map((entry) => entry.id === item.id ? { ...entry, isCompleted } : entry),
                      }) }));
                    }} />
                    {item.text}
                  </label>
                ))}
              </section>
            );
          })}
                </div>
                <section className="min-w-0 space-y-4 border-[var(--border-default)] md:border-l md:pl-4">
                  <h3 className="font-bold">Detalles</h3>
                  <div><h4 className="text-sm font-semibold">Responsables</h4>
                    <p className="text-sm text-[var(--text-secondary)]">{assigned.map((member) => member.name).join(', ') || 'Sin asignar'}</p></div>
                  <div><h4 className="text-sm font-semibold">Etiquetas</h4>
                    <div className="mt-1 flex flex-wrap gap-1">{card.labels.length ? card.labels.map((label) =>
                      <span key={label.id} className="rounded-full px-2 py-1 text-xs font-semibold" style={{ color: label.color, backgroundColor: label.bgColor }}>{label.name}</span>)
                      : <span className="text-sm text-[var(--text-secondary)]">Sin etiquetas</span>}</div></div>
                  <div><h4 className="text-sm font-semibold">Vencimiento</h4>
                    <p className="text-sm text-[var(--text-secondary)]">{dueDate && Number.isFinite(dueDate.getTime()) ? dateFormat.format(dueDate) : 'Sin fecha'}</p></div>
                  <div className="space-y-1"><h4 className="text-sm font-semibold">Adjuntos</h4>
                    {!card.attachments.length && <p className="text-sm text-[var(--text-secondary)]">Sin adjuntos</p>}
                    {card.attachments.map((file) => {
                      return <div key={file.id} className="flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--surface-subtle)] p-2 text-sm">
                        <Paperclip size={15} className="shrink-0" aria-hidden="true" />
                        <span className="min-w-0 flex-1 break-all">{file.name}</span>
                        <Button type="button" variant="ghost" size="sm" aria-label={`Descargar ${file.name}`}
                          className="size-8 !p-0" onClick={() => void download(file.name, file.id)}><Download size={16} /></Button>
                      </div>;
                    })}
                    {attachmentError && <p role="alert" className="text-sm text-[var(--color-danger)]">{attachmentError}</p>}
                  </div>
                </section>
              </div> : <div className="space-y-4">
                <section className="space-y-2">
                  <h3 className="font-bold">Historial de cambios</h3>
                  {loadingActivity || isSaving ? <p className="text-sm">Cargando historial…</p> : activityError ? <p role="alert" className="text-sm">{activityError}</p>
                    : activity.length ? <ul className="space-y-1 text-sm">{activity.map((entry) => (
                      <li key={entry.revision}>{entry.actor} · {dateFormat.format(new Date(entry.occurredAt))} · Revisión {entry.revision}</li>
                    ))}</ul> : <p className="text-sm text-[var(--text-secondary)]">Aún no hay cambios registrados.</p>}
                </section>
          <section className="space-y-3 border-t border-[var(--border-default)] pt-4">
            <h3 className="font-bold">Comentarios</h3>
            {card.comments.map((entry) => <div key={entry.id} className="rounded-[var(--radius-md)] bg-[var(--surface-subtle)] p-3 text-sm">
              <p className="font-semibold">{entry.authorName}</p><p className="whitespace-pre-wrap break-words">{entry.text}</p>
            </div>)}
            {author && <form className="space-y-2" onSubmit={(event) => {
              event.preventDefault();
              const text = comment.trim();
              if (!text) return;
              const entry = { id: crypto.randomUUID(), text, authorId: author.id, authorName: author.fullName, authorAvatar: '', createdAt: new Date().toISOString() };
              onUpdate((current) => ({ ...current, comments: [...current.comments, entry] }));
              setComment('');
            }}>
              <Textarea aria-label="Comentario" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Escribe un comentario…" rows={2} />
              <Button type="submit" size="sm" variant="navy" disabled={!comment.trim()} className="normal-case">Publicar</Button>
            </form>}
          </section>
              </div>}
            </div>
          </div>
        </div>

        {editing && (
          <KanbanTaskEditor key={`${card.id}:${listId}`} card={card} lists={lists} listId={listId} members={membersList}
            onClose={() => setEditing(false)} onSave={(updated, destination) => { onSave(updated, destination); setEditing(false); }}
            onArchive={onArchive} uploadProjectId={canUpload ? projectId : undefined} />
        )}
      </ModalContent>
    </Modal>
  );
}
