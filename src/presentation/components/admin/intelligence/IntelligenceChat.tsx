import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Database, MessagesSquare, Sparkles, PanelLeft, PanelLeftClose } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Spinner } from '../../ui/Spinner';
import { FeedbackAlert } from '../../ui/FeedbackAlert';
import { IntelligenceSessionList } from './IntelligenceSessionList';
import { IntelligenceMessageBubble } from './IntelligenceMessageBubble';
import { IntelligenceComposer } from './IntelligenceComposer';
import { IntelligenceHero } from './IntelligenceHero';
import { IntelligenceKnowledgeModal } from './IntelligenceKnowledgeModal';
import { useIntelligenceChat } from '../../../hooks/admin/useIntelligenceChat';
import { cn } from '@shared/utils';

interface IntelligenceChatProps {
  projectId: string;
  projectName: string;
}

type FeedbackState = { type: 'success' | 'error'; message: string } | null;

/**
 * Experiencia de chat IA (RAG) embebible: se monta dentro de la página de
 * Gestión de proyectos al pulsar la acción "IA" de una fila. El proyecto queda
 * fijo (pasado por props) y no se puede cambiar desde aquí.
 */
export function IntelligenceChat({ projectId, projectName }: IntelligenceChatProps) {
  const chat = useIntelligenceChat(projectId);
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;

  const [draft, setDraft] = useState('');
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [isKnowledgeOpen, setIsKnowledgeOpen] = useState(false);
  const [showSessionsOnMobile, setShowSessionsOnMobile] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(true);

  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Cantidad previa de mensajes: para bajar al fondo SOLO cuando se carga la
  // conversación o el usuario envía un mensaje, nunca durante el streaming.
  const prevMessageCountRef = useRef(0);

  // Animación de entrada del main (aparición = "desaparición a la inversa").
  useGSAP(() => {
    if (!rootRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.from(rootRef.current, prefersReduced
      ? { opacity: 0, duration: 0.08, clearProps: 'all' }
      : { opacity: 0, scale: 0.96, y: 12, duration: 0.45, ease: 'power3.out', clearProps: 'all' });
  }, { scope: rootRef });

  useEffect(() => {
    if (chat.error) setFeedback({ type: 'error', message: chat.error });
  }, [chat.error]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  // Scroll libre: NO hay auto-seguimiento durante la respuesta. Solo se baja al
  // fondo al cargar la conversación o cuando el usuario envía un mensaje; mientras
  // la IA escribe, el usuario controla el scroll por completo.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const count = chat.messages.length;
    const prev = prevMessageCountRef.current;
    prevMessageCountRef.current = count;
    if (count <= prev) return;
    const isInitialLoad = prev === 0;
    const lastIsUser = chat.messages[count - 1]?.role === 'USER';
    if (isInitialLoad || lastIsUser) {
      el.scrollTop = el.scrollHeight;
    }
  }, [chat.messages]);

  const ask = (question: string) => {
    const clean = question.trim();
    if (!clean) return;
    setDraft('');
    void chat.sendQuestion(clean, { projectId });
  };

  const handleSelectSession = (sessionId: string) => {
    chat.selectSession(sessionId);
    setShowSessionsOnMobile(false);
  };

  const handleNewSession = () => {
    chat.startNewSession();
    setShowSessionsOnMobile(false);
  };

  const hasConversation = chat.messages.length > 0 || chat.isStreaming;
  const placeholder = '¿Qué quieres saber sobre este proyecto de innovación?';

  // Chip de alcance de solo lectura con el proyecto fijado.
  const projectChip = (
    <div
      className="inline-flex h-9 max-w-[230px] items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--surface-subtle)] px-3"
      title={projectName || undefined}
    >
      <Sparkles size={14} className="shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
      <span className="truncate text-[length:var(--text-xs)] font-bold text-[var(--text-primary)]">
        {projectName || 'Proyecto'}
      </span>
    </div>
  );

  const scopeControls = (
    <>
      {isNarrow && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowSessionsOnMobile(true)}
          className="min-h-9 gap-1.5 rounded-full px-[var(--space-3)] normal-case"
        >
          <MessagesSquare size={14} aria-hidden="true" />
          <span className="hidden sm:inline">Conversaciones</span>
        </Button>
      )}
      {projectChip}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setIsKnowledgeOpen(true)}
        className="min-h-9 gap-1.5 rounded-full border border-[var(--border-default)] px-[var(--space-3)] normal-case"
      >
        <Database size={14} aria-hidden="true" />
        <span className="hidden sm:inline">Conocimiento</span>
      </Button>
    </>
  );

  const historyButton = !isNarrow ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => setIsHistoryOpen((open) => !open)}
      className="min-h-9 gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-3 py-1 normal-case text-[var(--text-secondary)] shadow-[var(--shadow-xs)] transition-all hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
      title={isHistoryOpen ? 'Ocultar historial' : 'Mostrar historial'}
    >
      {isHistoryOpen ? <PanelLeftClose size={15} /> : <PanelLeft size={15} />}
      <span className="hidden md:inline text-xs font-semibold">Historial</span>
    </Button>
  ) : (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => setShowSessionsOnMobile(true)}
      className="min-h-9 gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-3 py-1 normal-case text-[var(--text-secondary)] shadow-[var(--shadow-xs)] transition-all hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
    >
      <PanelLeft size={15} />
      <span className="hidden sm:inline text-xs font-semibold">Historial</span>
    </Button>
  );

  return (
    <>
      {feedback && (
        <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      <div ref={rootRef} className="flex h-[calc(100dvh-12rem)] min-h-[520px] w-full gap-[var(--space-4)] overflow-hidden">
        <section
          className={cn(
            'relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)]/30 bg-[var(--surface-base)]/40 shadow-[var(--shadow-card)] backdrop-blur-md transition-all duration-300',
            isNarrow && showSessionsOnMobile ? 'hidden' : 'flex flex-col',
          )}
        >
          {/* Fondo de marca persistente (equipo escalando) */}
          <div className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden rounded-[var(--radius-xl)]">
            <img
              src="/imagen-chat-IA.svg"
              alt=""
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 mx-auto h-[68%] w-auto max-w-none object-contain object-bottom opacity-90 sm:h-[80%]"
            />
            <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[var(--surface-base)]/30 to-transparent" />
          </div>

          {chat.isLoadingMessages ? (
            <div className="relative z-10 flex flex-1 items-center justify-center">
              <Spinner size="lg" />
            </div>
          ) : !hasConversation ? (
            <>
              <div className="absolute right-4 top-4 z-20">{historyButton}</div>
              <IntelligenceHero
                value={draft}
                onChange={setDraft}
                onSend={() => ask(draft)}
                onStop={chat.stopStreaming}
                isStreaming={chat.isStreaming}
                onKnowledgeClick={() => setIsKnowledgeOpen(true)}
                scopeSelect={projectChip}
                placeholder={placeholder}
              />
            </>
          ) : (
            <>
              <div className="relative z-10 flex items-center justify-between border-b border-[var(--border-subtle)]/40 bg-[var(--surface-base)]/30 px-4 py-3 backdrop-blur-sm">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-100)] text-[var(--color-brand-600)]">
                    <MessagesSquare size={14} aria-hidden="true" />
                  </div>
                  <span className="max-w-[200px] truncate text-sm font-bold text-[var(--text-primary)] sm:max-w-xs md:max-w-md lg:max-w-lg">
                    {chat.sessions.find((s) => s.id === chat.activeSessionId)?.title || 'Conversación activa'}
                  </span>
                </div>
                <div className="flex items-center gap-2">{historyButton}</div>
              </div>

              <div
                ref={scrollRef}
                className="relative z-10 min-h-0 flex-1 space-y-[var(--space-4)] overflow-y-auto custom-scrollbar-minimal bg-transparent p-[var(--space-4)] md:p-[var(--space-5)]"
              >
                {chat.messages.map((message) => (
                  <IntelligenceMessageBubble key={message.id} role={message.role} content={message.content} />
                ))}
                {chat.isStreaming && (
                  <IntelligenceMessageBubble role="ASSISTANT" content={chat.displayedStreamingContent ?? ''} isStreaming />
                )}
              </div>

              <div className="relative z-10 border-t border-[var(--border-subtle)]/40 bg-[var(--surface-base)]/20 p-[var(--space-3)] backdrop-blur-sm">
                <IntelligenceComposer
                  value={draft}
                  onChange={setDraft}
                  onSend={() => ask(draft)}
                  onStop={chat.stopStreaming}
                  isStreaming={chat.isStreaming}
                  placeholder={placeholder}
                  footerStart={scopeControls}
                />
              </div>
            </>
          )}
        </section>

        <aside
          className={cn(
            'min-h-0 overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)]/30 bg-[var(--surface-base)]/25 backdrop-blur-md transition-all duration-300 ease-in-out',
            isNarrow
              ? (showSessionsOnMobile ? 'block w-full p-[var(--space-3)]' : 'hidden w-0 border-0 p-0')
              : (isHistoryOpen ? 'w-[280px] p-[var(--space-3)] opacity-100' : 'pointer-events-none w-0 border-0 p-0 opacity-0'),
          )}
        >
          <div className="h-full w-full lg:w-[254px]">
            <IntelligenceSessionList
              sessions={chat.sessions}
              activeSessionId={chat.activeSessionId}
              isLoading={chat.isLoadingSessions}
              disabled={chat.isStreaming}
              onSelect={handleSelectSession}
              onNew={handleNewSession}
            />
          </div>
        </aside>
      </div>

      <IntelligenceKnowledgeModal
        open={isKnowledgeOpen}
        onOpenChange={setIsKnowledgeOpen}
        projectId={projectId}
        projectName={projectName}
        onReindexed={(chunks) => setFeedback({ type: 'success', message: `Conocimiento reindexado: ${chunks} fragmento${chunks === 1 ? '' : 's'}.` })}
        onError={(message) => setFeedback({ type: 'error', message })}
      />
    </>
  );
}
