import { useRef, useState, type Ref } from 'react';
import { ArrowRight, MessageSquareText, Paperclip, Pencil, Send, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Textarea';
import { AdminSelectField } from '../admin/AdminSelectField';
import type { ProjectMentoring } from '@domain';
import type { useProjectMentoring } from '../../hooks/projects/useProjectMentoring';
import { cn } from '@shared/utils';

const MAX_FILES = 5;
const GENERAL = 'GENERAL'; // Radix Select no admite value vacío en un item.
const fmt = (value?: string | null) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
};

type Mentoring = ReturnType<typeof useProjectMentoring>;
interface Props {
  data: ProjectMentoring;
  mentoring: Mentoring;
  run: (action: () => Promise<void>, ok: string) => Promise<void>;
  pageLayout?: { composerOpen: boolean; inputRef: Ref<HTMLTextAreaElement> };
}

// Feedback de mentoría: lista, edición/borrado de los propios y alta general o por hito con adjuntos.
export function MentoringFeedbackSection({ data, mentoring, run, pageLayout }: Props) {
  const [draft, setDraft] = useState('');
  const [stageId, setStageId] = useState(GENERAL);
  const [files, setFiles] = useState<File[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [showAll, setShowAll] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const stageNames = new Map(data.stages.map((s) => [s.id, s.name]));
  const stageOptions = [{ value: GENERAL, label: 'Feedback general' }, ...data.stages.map((s) => ({ value: s.id, label: s.name }))];
  const Heading = pageLayout ? 'h2' : 'h3';
  const orderedFeedback = pageLayout
    ? data.feedback.toSorted((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
    : data.feedback;
  const isPreview = Boolean(pageLayout && !showAll && orderedFeedback.length > 2);
  const visibleFeedback = isPreview ? orderedFeedback.slice(0, 2) : orderedFeedback;

  return (
    <section>
      <Heading className={cn('font-bold text-[var(--text-primary)]', pageLayout
        ? 'border-b border-[var(--border-default)] pb-[var(--space-3)] text-[length:var(--text-xl)]'
        : 'inline-flex items-center gap-[var(--space-2)] text-sm')}>
        {!pageLayout && <MessageSquareText size={16} aria-hidden="true" />}
        {pageLayout ? 'Feedback de mentoría' : `Feedback de mentoría (${data.feedback.length})`}
      </Heading>
      <ol role="list" className={cn('flex flex-col', pageLayout ? 'divide-y divide-[var(--border-default)]' : 'mt-2 gap-[var(--space-3)]')}>
        {data.feedback.length === 0 && <li className={cn('text-sm text-[var(--text-muted)]', pageLayout && 'py-[var(--space-3)]')}>Todavía no hay feedback registrado.</li>}
        {visibleFeedback.map((f) => {
          const own = f.authorId === mentoring.userId && mentoring.isMentor;
          return (
            <li key={f.id} className={pageLayout
              ? 'relative py-[var(--space-3)] ps-[var(--space-8)]'
              : 'rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-3)]'}>
              {pageLayout && <MessageSquareText size={18} className="absolute start-0 top-[var(--space-4)] text-[var(--text-secondary)]" aria-hidden="true" />}
              {f.stageId && <p className="mb-1 text-[length:var(--text-xs)] font-bold text-[var(--text-secondary)]">Hito: {stageNames.get(f.stageId) ?? 'Hito'}</p>}
              {editingId === f.id ? (
                <div className="flex flex-col gap-[var(--space-2)]">
                  <Textarea label="Editar feedback" rows={3} maxLength={2000} value={editDraft} onChange={(e) => setEditDraft(e.target.value)} />
                  <div className="flex justify-end gap-[var(--space-2)]">
                    <Button variant="ghost" size="sm" className="min-h-10" onClick={() => setEditingId(null)}>Cancelar</Button>
                    <Button variant="navy" size="sm" className="min-h-10" disabled={!editDraft.trim() || mentoring.busy === f.id}
                      onClick={() => void run(async () => { await mentoring.editFeedback(f.id, editDraft.trim()); setEditingId(null); }, 'Feedback actualizado.')}>Guardar</Button>
                  </div>
                </div>
              ) : (
                <p className="break-words whitespace-pre-line text-sm text-[var(--text-primary)]">{f.content}</p>
              )}
              {f.attachments?.map((a) => (
                <p key={a.id} className="mt-1 inline-flex items-center gap-1 text-[length:var(--text-xs)] text-[var(--text-secondary)]"><Paperclip size={12} aria-hidden="true" /> {a.fileName}</p>
              ))}
              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="text-[length:var(--text-xs)] tabular-nums text-[var(--text-muted)]">{fmt(f.createdAt)}{f.editedAt ? ' (editado)' : ''}</p>
                {own && editingId !== f.id && (
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" aria-label="Editar feedback" className="min-h-10 min-w-10" onClick={() => { setEditingId(f.id); setEditDraft(f.content); }}><Pencil size={14} /></Button>
                    <Button variant="ghost" size="sm" aria-label="Eliminar feedback" className="min-h-10 min-w-10" disabled={mentoring.busy === f.id}
                      onClick={() => void run(() => mentoring.deleteFeedback(f.id), 'Feedback eliminado.')}><Trash2 size={14} /></Button>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {isPreview && (
        <Button type="button" variant="ghost" className="min-h-11 justify-start px-0 font-semibold normal-case tracking-normal underline underline-offset-4 hover:bg-transparent" onClick={() => setShowAll(true)}>
          Ver los {orderedFeedback.length} comentarios <ArrowRight size={16} aria-hidden="true" />
        </Button>
      )}
      {mentoring.isMentor && (!pageLayout || pageLayout.composerOpen) && (
        <div id={pageLayout ? 'mentoring-feedback-composer' : undefined} className="mt-[var(--space-3)] flex flex-col gap-[var(--space-2)]">
          <AdminSelectField label="Dirigido a" value={stageId} options={stageOptions} onChange={(v) => { setStageId(v); if (v === GENERAL) setFiles([]); }} />
          <Textarea ref={pageLayout?.inputRef} label="Nuevo feedback para el equipo" aria-label="Nuevo feedback para el equipo" rows={3} maxLength={2000} value={draft} onChange={(e) => setDraft(e.target.value)} />
          {stageId !== GENERAL && (
            <div className="flex flex-wrap items-center gap-2">
              <input ref={fileInput} type="file" multiple hidden onChange={(e) => { setFiles(Array.from(e.target.files ?? []).slice(0, MAX_FILES)); e.target.value = ''; }} />
              <Button variant="outlined" size="sm" className="min-h-10" onClick={() => fileInput.current?.click()}><Paperclip size={14} /> Adjuntar (máx. {MAX_FILES})</Button>
              {files.map((file) => <span key={file.name} className="text-[length:var(--text-xs)] text-[var(--text-secondary)]">{file.name}</span>)}
            </div>
          )}
          <Button variant="navy" disabled={!draft.trim() || mentoring.busy === 'feedback'} className="min-h-10 gap-2 self-end rounded-full px-[var(--space-5)] normal-case disabled:opacity-50"
            onClick={() => void run(async () => { await mentoring.addFeedback(draft.trim(), stageId !== GENERAL ? { stageId, files } : undefined); setDraft(''); setFiles([]); }, 'Feedback enviado al equipo.')}>
            <Send size={15} aria-hidden="true" /> {mentoring.busy === 'feedback' ? 'Enviando…' : 'Enviar feedback'}
          </Button>
        </div>
      )}
      {!mentoring.isMentor && (
        <p className="mt-[var(--space-3)] text-[length:var(--text-xs)] text-[var(--text-muted)]">Solo los mentores asignados pueden registrar feedback.</p>
      )}
    </section>
  );
}
