import React from 'react';
import { 
  FileText, 
  Sliders, 
  Award, 
  MessageSquare, 
  Send, 
  ArrowRight
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Textarea';
import type { 
  ProjectDocument, 
  ProjectEvaluation, 
  ProjectComment 
} from '../../features/admin/types';

interface ProjectEvaluacionTabProps {
  documents: ProjectDocument[];
  evaluations: ProjectEvaluation[];
  comments: ProjectComment[];
  evalPending: boolean;
  evalScore: string;
  setEvalScore: (val: string) => void;
  evalFeedback: string;
  setEvalFeedback: (val: string) => void;
  handleEvaluate: (e: React.FormEvent) => Promise<void>;
  commentPending: boolean;
  commentText: string;
  setCommentText: (val: string) => void;
  handleAddComment: (e: React.FormEvent) => Promise<void>;
  formatDate: (value: string | null | undefined) => string;
}

export function ProjectEvaluacionTab({
  documents,
  evaluations,
  comments,
  evalPending,
  evalScore,
  setEvalScore,
  evalFeedback,
  setEvalFeedback,
  handleEvaluate,
  commentPending,
  commentText,
  setCommentText,
  handleAddComment,
  formatDate
}: ProjectEvaluacionTabProps) {
  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-3 duration-300">
      {/* Row 1: Deliverable documents list */}
      <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-6 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2.5 flex items-center gap-1.5">
          <FileText size={14} /> Evidencias Cargadas por Alumnos
        </h3>
        <div className="divide-y divide-[var(--border-subtle)] max-h-[300px] overflow-y-auto pr-1">
          {documents && documents.length > 0 ? (
            documents.map((doc) => (
              <div key={doc.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0">
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-black text-[var(--text-primary)] truncate" title={doc.name}>
                    {doc.name}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                    Subido por {doc.uploadedByName} · {formatDate(doc.uploadedAt)}
                  </p>
                </div>
                <a
                  href={doc.fileUrl}
                  onClick={(e) => doc.fileUrl === '#' && e.preventDefault()}
                  className="shrink-0 flex items-center gap-1 px-3 py-1.5 text-[10px] font-bold bg-[var(--surface-base)] border border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--color-brand-100)] rounded-md shadow-[var(--shadow-xs)]"
                >
                  Descargar <ArrowRight size={12} />
                </a>
              </div>
            ))
          ) : (
            <p className="text-xs text-[var(--text-muted)] italic py-4 text-center">Sin documentos subidos todavía.</p>
          )}
        </div>
      </div>

      {/* Row 2: Score/Evaluation Form */}
      <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-6 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2.5 flex items-center gap-1.5">
          <Sliders size={14} /> Evaluar Proyecto de Innovación
        </h3>
        <form onSubmit={handleEvaluate} className="space-y-5 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Left Col: Range slider for score */}
            <div className="space-y-3 bg-[var(--surface-base)] border border-[var(--border-default)] p-4 rounded-[var(--radius-md)]">
              <label className="font-bold text-[var(--text-muted)] flex justify-between items-center">
                <span className="uppercase tracking-wider text-[9px]">Puntaje de Rúbrica</span>
                <span className="text-[var(--text-primary)] font-black text-sm bg-[var(--surface-subtle)] border border-[var(--border-default)] px-3 py-1 rounded">
                  {evalScore || '0.0'} / 20
                </span>
              </label>
              
              <input
                type="range"
                min="0"
                max="20"
                step="0.5"
                value={evalScore || '10'}
                onChange={(e) => setEvalScore(e.target.value)}
                className="w-full h-1 bg-[var(--surface-subtle)] border border-[var(--border-default)] rounded-lg appearance-none cursor-pointer accent-[var(--color-brand-500)] mt-4"
                required
              />
              <div className="flex justify-between text-[9px] font-bold text-[var(--text-muted)]">
                <span>0 (Mínimo)</span>
                <span>10 (Regular)</span>
                <span>20 (Excelente)</span>
              </div>
            </div>
            
            {/* Right Col: Feedback textarea */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">Observaciones y Feedback de Mejora</label>
              <Textarea
                placeholder="Redacta la retroalimentación técnica o metodológica para el equipo del proyecto..."
                value={evalFeedback}
                onChange={(e) => setEvalFeedback(e.target.value)}
                className="text-xs min-h-[96px] border-[var(--border-default)] bg-[var(--surface-base)] placeholder:text-[var(--text-muted)]"
                required
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant="navy" size="md" disabled={evalPending} className="w-full md:w-auto px-6 h-10 text-xs shrink-0">
              Registrar Calificación
            </Button>
          </div>
        </form>
      </div>

      {/* Row 3: Evaluations History List */}
      <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-6 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2.5 flex items-center gap-1.5">
          <Award size={14} /> Historial de Calificaciones
        </h3>
        <div className="space-y-3">
          {evaluations && evaluations.length > 0 ? (
            evaluations.map((ev) => (
              <div key={ev.id} className="bg-[var(--surface-base)] border border-[var(--border-default)] rounded-[var(--radius-md)] p-4 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <p className="font-bold text-[var(--text-muted)]">
                    Evaluado por <span className="text-[var(--text-primary)] font-black">{ev.evaluatedByName}</span>
                  </p>
                  <span className="font-mono font-black text-xs text-[var(--color-success)] bg-[var(--color-success-bg)] border border-[var(--color-success)]/10 px-2 py-0.5 rounded">
                    Nota: {ev.score}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] italic leading-relaxed bg-[var(--surface-subtle)]/30 border border-[var(--border-subtle)] rounded p-2.5">
                  "{ev.feedback}"
                </p>
                <p className="text-[9px] text-[var(--text-muted)] text-right">
                  Fecha de evaluación: {formatDate(ev.evaluatedAt)}
                </p>
              </div>
            ))
          ) : (
            <p className="text-xs text-[var(--text-muted)] italic py-2">No se han registrado evaluaciones todavía.</p>
          )}
        </div>
      </div>

      {/* Row 4: Muro de Discusión (Comentarios Integrados) */}
      <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-6 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2.5 flex items-center gap-1.5">
          <MessageSquare size={14} /> Muro de Discusión del Proyecto
        </h3>
        
        {/* Comment feed */}
        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
          {comments && comments.length > 0 ? (
            comments.map((comm) => (
              <div key={comm.id} className="flex gap-3 text-xs bg-[var(--surface-base)] border border-[var(--border-default)] rounded-[var(--radius-lg)] p-4">
                <div className="h-8 w-8 rounded-full bg-[var(--color-brand-100)] text-[var(--color-brand-700)] flex items-center justify-center font-bold font-[var(--font-display)] shrink-0">
                  {comm.createdByName ? comm.createdByName[0].toUpperCase() : 'U'}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-baseline">
                    <p className="font-black text-[var(--text-primary)]">{comm.createdByName}</p>
                    <span className="text-[9px] text-[var(--text-muted)]">{formatDate(comm.createdAt)}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 select-text whitespace-pre-wrap leading-relaxed">
                    {comm.content}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-[var(--text-muted)] italic py-4 text-center">No hay comentarios en este muro. Envía una consulta para iniciar.</p>
          )}
        </div>

        {/* Add comment form */}
        <form onSubmit={handleAddComment} className="flex gap-3 items-end pt-4 border-t border-[var(--border-subtle)]">
          <div className="flex-1">
            <Textarea
              placeholder="Escribe un mensaje de feedback o consulta..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="text-xs min-h-[54px] border-[var(--border-default)] bg-[var(--surface-base)] placeholder:text-[var(--text-muted)]"
              required
            />
          </div>
          <Button 
            type="submit" 
            variant="navy" 
            disabled={commentPending} 
            className="h-[54px] w-[54px] px-0 flex items-center justify-center rounded-[var(--radius-md)] shrink-0 bg-[var(--color-brand-500)] text-[var(--color-text-inverse)] hover:bg-[var(--color-brand-600)]"
          >
            <Send size={16} />
          </Button>
        </form>
      </div>
    </div>
  );
}
