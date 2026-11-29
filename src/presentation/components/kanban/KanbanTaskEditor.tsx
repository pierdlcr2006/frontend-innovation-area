import { container } from '@infrastructure/di/container';
import { KANBAN_LABELS } from '@presentation/mocks/mockKanbanData';
import { Textarea } from '../ui/Textarea';
import { useState, type CSSProperties } from 'react';
import type { KanbanCard, KanbanList } from '@domain/entities/kanban';
import type { TeamMember } from '@presentation/mocks/mockData';
import { Button } from '../ui/Button';
import { Checkbox } from '../ui/Checkbox';
import { Input } from '../ui/Input';
import { Modal, ModalContent, ModalDescription, ModalTitle } from '../ui/Modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';

// Editor de tareas Kanban: modifica asignación, columna y checklist en un solo guardado.
export function KanbanTaskEditor({ card, lists, listId, members, onClose, onSave, onArchive, uploadProjectId }: {
  card: KanbanCard;
  lists: KanbanList[];
  listId: string;
  members: TeamMember[];
  onClose: () => void;
  onArchive?: () => void;
  uploadProjectId?: string;
  onSave: (card: KanbanCard, listId: string) => void;
}) {
  const [draft, setDraft] = useState(card);
  const [file, setFile] = useState<File>();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [checklistText, setChecklistText] = useState('');
  const [destination, setDestination] = useState(listId);

  return (
    <Modal open onOpenChange={(open) => { if (!open && !uploading) onClose(); }}>
      <ModalContent placement="right" className="kanban-task-editor max-w-[26rem] border-l border-[var(--border-default)]">
        <header className="shrink-0 border-b border-[var(--border-default)] py-7 pl-5 pr-16">
          <ModalTitle className="text-lg">Editar tarea</ModalTitle>
          <ModalDescription className="sr-only">Modifica los datos de la tarea seleccionada.</ModalDescription>
        </header>
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={async (event) => {
            event.preventDefault();
            if (!draft.title.trim() || uploading) return;
            setError('');
            let attachments = draft.attachments;
            if (file && uploadProjectId) {
              setUploading(true);
              try {
                const document = await container.projects.uploadDocument.execute(uploadProjectId, file, 'DOCUMENT');
                attachments = [...attachments, { id: document.id, name: document.fileName, url: '', type: 'document', createdAt: document.uploadedAt }];
                setFile(undefined);
              } catch {
                setError('No se pudo subir el adjunto. Revisa el formato y el tamaño.');
                return;
              } finally { setUploading(false); }
            }
            onSave({ ...draft, title: draft.title.trim(), attachments }, destination);
        }}>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-5">
            <label className="block space-y-1 text-sm font-semibold">
              <span>Título</span><Input aria-label="Título" autoFocus required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
            </label>
            <label className="block space-y-1 text-sm font-semibold">
              <span>Descripción</span>
              <Textarea aria-label="Descripción" rows={3} value={draft.description ?? ''} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
            </label>
            <div className="space-y-1 text-sm font-semibold">
              <span>Columna</span>
              <Select value={destination} onValueChange={setDestination}>
                <SelectTrigger aria-label="Columna"><SelectValue /></SelectTrigger>
                <SelectContent>{lists.map((list) => <SelectItem key={list.id} value={list.id}>{list.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <fieldset className="space-y-2 text-sm">
              <legend className="font-semibold">Responsables</legend>
              {members.map((member) => (
                <label key={member.id} className="flex items-center gap-2">
                  <Checkbox checked={draft.members.includes(member.id)}
                    onChange={(event) => setDraft({ ...draft, members: event.target.checked
                      ? [...draft.members, member.id] : draft.members.filter((id) => id !== member.id) })} />
                  {member.name}
                </label>
              ))}
            </fieldset>
            <label className="block space-y-1 text-sm font-semibold">
              <span>Vencimiento</span>
              <Input aria-label="Vencimiento" type="date" value={draft.dueDate?.slice(0, 10) ?? ''} onChange={(event) => {
                const dueDate = event.target.value || undefined;
                const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
                setDraft({ ...draft, dueDate, isOverdue: Boolean(dueDate && dueDate < today) });
              }} />
            </label>
            <fieldset className="space-y-2 text-sm">
              <legend className="font-semibold">Etiquetas</legend>
              <div className="flex flex-wrap gap-2.5">
                {Object.values(KANBAN_LABELS).map((label) => (
                  <label key={label.id} className="kanban-task-label inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 font-semibold"
                    style={{ '--label-fill': label.bgColor === 'var(--color-danger)' ? 'color-mix(in srgb, var(--color-danger) 24%, var(--color-danger-bg))' : label.bgColor,
                      '--label-ink': label.bgColor === 'var(--color-danger)' ? 'var(--color-danger)' : label.color } as CSSProperties}>
                    <Checkbox className="size-4 shrink-0" checked={draft.labels.some(({ id }) => id === label.id)} onChange={(event) => setDraft({
                      ...draft, labels: event.target.checked ? [...draft.labels, label] : draft.labels.filter(({ id }) => id !== label.id),
                    })} />
                    {label.name}
                  </label>
                ))}
              </div>
            </fieldset>
            {draft.checklists.map((checklist) => (
              <fieldset key={checklist.id} className="space-y-2 text-sm">
                <legend className="font-semibold">{checklist.title}</legend>
                {checklist.items.map((item) => (
                  <label key={item.id} className="flex items-center gap-2">
                    <Checkbox checked={item.isCompleted} onChange={(event) => setDraft({
                      ...draft,
                      checklists: draft.checklists.map((current) => current.id !== checklist.id ? current : {
                        ...current, items: current.items.map((entry) => entry.id !== item.id ? entry : { ...entry, isCompleted: event.target.checked }),
                      }),
                    })} />
                    {item.text}
                  </label>
                ))}
              </fieldset>
            ))}
            <div className="space-y-2">
              <Input aria-label="Nuevo elemento del checklist" placeholder="Nuevo elemento del checklist"
                value={checklistText} onChange={(event) => setChecklistText(event.target.value)} />
              <Button type="button" size="sm" variant="outlined" disabled={!checklistText.trim()} className="normal-case" onClick={() => {
                const item = { id: crypto.randomUUID(), text: checklistText.trim(), isCompleted: false };
                const [first, ...rest] = draft.checklists;
                const checklist = first ?? { id: crypto.randomUUID(), title: 'Checklist', items: [] };
                setDraft({ ...draft, checklists: [{ ...checklist, items: [...checklist.items, item] }, ...rest] });
                setChecklistText('');
              }}>Añadir al checklist</Button>
            </div>
            {uploadProjectId && <label className="block space-y-1 text-sm font-semibold">
              <span>Adjuntar archivo</span>
              <Input aria-label="Adjuntar archivo" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.xlsx,.csv,.txt,.pptx,.zip"
                onChange={(event) => setFile(event.target.files?.[0])} disabled={uploading} />
            </label>}
          </div>
          <footer className="shrink-0 space-y-2 border-t border-[var(--border-default)] px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {error && <p role="alert" className="text-sm text-[var(--color-danger)]">{error}</p>}
            <Button type="submit" variant="navy" disabled={!draft.title.trim() || uploading}
              className="mentor-raised-action mentor-raised-action--navy w-full normal-case tracking-normal">{uploading ? 'Subiendo…' : 'Guardar cambios'}</Button>
            {onArchive && <Button type="button" variant="outlined" size="sm" disabled={uploading} className="normal-case" onClick={onArchive}>
              {card.archived ? 'Restaurar tarea' : 'Archivar tarea'}
            </Button>}
          </footer>
        </form>
      </ModalContent>
    </Modal>
  );
}
