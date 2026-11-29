import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';
import { container } from '@infrastructure/di/container';
import type { ChatSession, ChatMessage, ChatSource } from '@domain';

type SendScope = { applicationId?: string; campusCode?: string };

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError && error.message) return error.message;
  return translateApiError(error, 'No pudimos completar la operación.');
}

function deriveTitle(question: string): string {
  const clean = question.trim().replace(/\s+/g, ' ');
  return clean.length > 80 ? `${clean.slice(0, 77)}…` : clean;
}

/**
 * Hook del chat de Project Intelligence: lista las sesiones del usuario, carga el
 * historial de una sesión y orquesta el streaming RAG (tokens + fuentes) vía el
 * container. La UI solo renderiza estado y dispara acciones.
 */
export function useIntelligenceChat(selectedApplicationId?: string) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingContent, setStreamingContent] = useState<string | null>(null);
  const [displayedStreamingContent, setDisplayedStreamingContent] = useState<string | null>(null);
  // Las fuentes que recupera el RAG (evento SSE `sources`) no se muestran en la
  // UI; se consumen para no romper el contrato del stream pero se descartan.
  const [, setStreamingSources] = useState<ChatSource[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancelRef = useRef<(() => void) | null>(null);
  const isNetworkDoneRef = useRef(false);
  const finishedSessionIdRef = useRef<string | null>(null);
  const activeApplicationIdRef = useRef<string | undefined>(undefined);
  const streamingContentRef = useRef('');
  const displayedStreamingContentRef = useRef('');
  const displayedSegmentCountRef = useRef(0);

  const loadSessions = useCallback(async (applicationId?: string, signal?: AbortSignal, silent = false) => {
    if (!silent) setIsLoadingSessions(true);
    try {
      const result = await container.intelligence.listSessions.execute(applicationId, signal);
      if (signal?.aborted) return;
      setSessions(result ?? []);
    } catch (err) {
      if (signal?.aborted) return;
      setError(getErrorMessage(err));
    } finally {
      if (!silent && !signal?.aborted) setIsLoadingSessions(false);
    }
  }, []);

  const loadMessages = useCallback(async (sessionId: string, signal?: AbortSignal) => {
    setIsLoadingMessages(true);
    try {
      const result = await container.intelligence.listMessages.execute(sessionId, signal);
      if (signal?.aborted) return;
      setMessages(result ?? []);
    } catch (err) {
      if (signal?.aborted) return;
      setError(getErrorMessage(err));
    } finally {
      if (!signal?.aborted) setIsLoadingMessages(false);
    }
  }, []);

  // Sync ref with streamingContent
  useEffect(() => {
    streamingContentRef.current = streamingContent ?? '';
  }, [streamingContent]);


  useEffect(() => {
    const controller = new AbortController();
    void loadSessions(selectedApplicationId, controller.signal);
    return () => {
      controller.abort();
      cancelRef.current?.();
    };
  }, [selectedApplicationId, loadSessions]);

  // Bucle del efecto typewriter (revelado carácter a carácter con cadencia
  // estable). El backend puede entregar los tokens muy rápido o en bloques
  // grandes; aquí se desacopla esa llegada del *render*, mostrando el texto a un
  // ritmo legible. El catch-up es suave y acotado: solo acelera el grueso del
  // texto cuando va muy por detrás, pero la cola siempre se revela a 1 carácter
  // por tick para que el efecto se aprecie hasta el final.
  useEffect(() => {
    if (!isStreaming) return undefined;

    const TICK_MS = 16; // ~60 fps
    const timer = window.setInterval(() => {
      const target = streamingContentRef.current;
      const displayedLen = displayedSegmentCountRef.current;

      if (displayedLen < target.length) {
        const remaining = target.length - displayedLen;
        // Paso adaptativo: rápido cuando queda mucho, lento (1 char) al final.
        const step = remaining > 600 ? 9 : remaining > 250 ? 5 : remaining > 60 ? 2 : 1;
        const nextLen = Math.min(displayedLen + step, target.length);
        const nextText = target.slice(0, nextLen);

        displayedSegmentCountRef.current = nextLen;
        displayedStreamingContentRef.current = nextText;
        setDisplayedStreamingContent(nextText);
      } else if (isNetworkDoneRef.current) {
        window.clearInterval(timer);

        // Fijamos el mensaje del asistente localmente con el texto ya revelado:
        // así la burbuja de streaming se reemplaza por el mensaje final en el
        // mismo render (sin hueco) y sin recargar el historial (que disparaba el
        // spinner y producía el parpadeo de "recarga").
        const finalText = displayedStreamingContentRef.current;
        const sid = finishedSessionIdRef.current;

        setIsStreaming(false);
        setStreamingContent(null);
        setDisplayedStreamingContent(null);
        setStreamingSources([]);
        displayedStreamingContentRef.current = '';
        displayedSegmentCountRef.current = 0;

        if (sid && finalText) {
          setMessages((prev) => [
            ...prev,
            {
              id: `local-assistant-${Date.now()}`,
              sessionId: sid,
              role: 'ASSISTANT',
              content: finalText,
              createdAt: new Date().toISOString(),
            },
          ]);
        }
        // Refresca el panel de sesiones (título/fecha) sin spinner.
        void loadSessions(activeApplicationIdRef.current, undefined, true);
      }
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [isStreaming, loadMessages, loadSessions]);

  const selectSession = useCallback((sessionId: string) => {
    cancelRef.current?.();
    setIsStreaming(false);
    setStreamingContent(null);
    setDisplayedStreamingContent(null);
    setStreamingSources([]);
    displayedStreamingContentRef.current = '';
    displayedSegmentCountRef.current = 0;
    setActiveSessionId(sessionId);
    void loadMessages(sessionId);
  }, [loadMessages]);

  const startNewSession = useCallback(() => {
    cancelRef.current?.();
    setIsStreaming(false);
    setStreamingContent(null);
    setDisplayedStreamingContent(null);
    setStreamingSources([]);
    displayedStreamingContentRef.current = '';
    displayedSegmentCountRef.current = 0;
    setActiveSessionId(null);
    setMessages([]);
    setError(null);
  }, []);

  const sendQuestion = useCallback(async (question: string, scope: SendScope = {}) => {
    const trimmed = question.trim();
    if (!trimmed || isStreaming) return;
    setError(null);

    const activeApplicationId = scope.applicationId || selectedApplicationId;
    let sessionId = activeSessionId;
    try {
      if (!sessionId) {
        if (!activeApplicationId) {
          throw new Error('Debes seleccionar una postulación para iniciar la conversación.');
        }
        const session = await container.intelligence.createSession.execute(activeApplicationId, { title: deriveTitle(trimmed) });
        sessionId = session.id;
        setSessions((prev) => [session, ...prev]);
        setActiveSessionId(session.id);
      }
    } catch (err) {
      setError(getErrorMessage(err));
      return;
    }

    const optimisticUser: ChatMessage = {
      id: `local-user-${Date.now()}`,
      sessionId,
      role: 'USER',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);
    
    // Initialize streaming states
    setStreamingContent('');
    setDisplayedStreamingContent('');
    setStreamingSources([]);
    setIsStreaming(true);
    isNetworkDoneRef.current = false;
    finishedSessionIdRef.current = null;
    activeApplicationIdRef.current = undefined;
    displayedStreamingContentRef.current = '';
    displayedSegmentCountRef.current = 0;

    const finishedSessionId = sessionId;
    cancelRef.current = container.intelligence.streamAnswer.execute(
      sessionId,
      { question: trimmed, applicationId: activeApplicationId, campusCode: scope.campusCode },
      {
        onToken: (token) => setStreamingContent((prev) => (prev ?? '') + token),
        onSources: (sources) => setStreamingSources(sources),
        onDone: () => {
          cancelRef.current = null;
          isNetworkDoneRef.current = true;
          finishedSessionIdRef.current = finishedSessionId;
          activeApplicationIdRef.current = activeApplicationId;
        },
        onError: (message) => {
          cancelRef.current = null;
          setIsStreaming(false);
          setStreamingContent(null);
          setDisplayedStreamingContent(null);
          setStreamingSources([]);
          setError(message);
        },
      },
    );
  }, [activeSessionId, isStreaming, loadMessages, loadSessions, selectedApplicationId]);

  const stopStreaming = useCallback(() => {
    cancelRef.current?.();
    cancelRef.current = null;
    setIsStreaming(false);
    setStreamingContent(null);
    setDisplayedStreamingContent(null);
    setStreamingSources([]);
    displayedStreamingContentRef.current = '';
    displayedSegmentCountRef.current = 0;
  }, []);

  return {
    sessions,
    activeSessionId,
    messages,
    streamingContent,
    displayedStreamingContent,
    isLoadingSessions,
    isLoadingMessages,
    isStreaming,
    error,
    clearError: () => setError(null),
    selectSession,
    startNewSession,
    sendQuestion,
    stopStreaming,
  };
}
