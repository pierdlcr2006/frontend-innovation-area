import { Bot, User } from 'lucide-react';
import { cn } from '@shared/utils';
import { LoadingLines } from '../../ui/LoadingLines';
import { IntelligenceSourceList } from './IntelligenceSourceList';
import type { ChatMessageRole, ChatSource } from '@domain';

interface IntelligenceMessageBubbleProps {
  role: ChatMessageRole;
  content: string;
  sources?: ChatSource[];
  isStreaming?: boolean;
}

const renderFormattedContent = (text: string, isStreaming: boolean) => {
  if (!text) return null;
  
  const boldParts = text.split('**');
  
  return boldParts.map((boldPart, boldIndex) => {
    const isBold = boldIndex % 2 === 1;
    const words = boldPart.split(/(\s+)/);
    
    const renderedWords = words.map((word, wordIndex) => {
      if (word.trim() === '') {
        return word;
      }
      const isRecent = isStreaming && boldIndex === boldParts.length - 1 && wordIndex >= words.length - 10;
      return (
        <span
          key={wordIndex}
          className={cn(isRecent && 'inline-block animate-fade-in-token')}
        >
          {word}
        </span>
      );
    });

    if (isBold) {
      return (
        <strong key={boldIndex} className="font-extrabold text-[var(--text-primary)]">
          {renderedWords}
        </strong>
      );
    }
    
    return <span key={boldIndex}>{renderedWords}</span>;
  });
};

/**
 * Burbuja de un mensaje del chat IA. El usuario se alinea a la derecha con el
 * color de marca; el asistente a la izquierda con avatar de bot, soportando el
 * cursor de escritura mientras llega el streaming y la lista de fuentes citadas.
 */
export function IntelligenceMessageBubble({ role, content, sources = [], isStreaming = false }: IntelligenceMessageBubbleProps) {
  const isUser = role === 'USER';

  return (
    <div className={cn('flex items-start gap-[var(--space-3)]', isUser && 'flex-row-reverse')}>
      <div
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-full',
          isUser
            ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-600)]'
            : 'bg-[var(--color-accent-500)]/15 text-[var(--color-accent-600)]',
        )}
      >
        {isUser ? <User size={17} aria-hidden="true" /> : <Bot size={17} aria-hidden="true" />}
      </div>

      <div className={cn('flex min-w-0 max-w-[85%] flex-col gap-1 md:max-w-[75%]', isUser ? 'items-end' : 'items-start')}>
        <span className="px-1 text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
          {isUser ? 'Tú' : 'Asistente IA'}
        </span>
        <div
          className={cn(
            'rounded-[var(--radius-lg)] px-[var(--space-4)] py-[var(--space-3)] text-[length:var(--text-sm)] font-medium leading-6 shadow-[var(--shadow-xs)] backdrop-blur-sm',
            isUser
              ? 'rounded-tr-sm bg-[var(--color-brand-600)]/90 text-[var(--text-inverse)]'
              : 'rounded-tl-sm border border-[var(--border-subtle)]/40 bg-[var(--surface-base)]/50 text-[var(--text-primary)]',
          )}
        >
          {content === '' && isStreaming ? (
            <div className="flex min-h-[24px] items-center py-1">
              <LoadingLines />
            </div>
          ) : (
            <p className="whitespace-pre-wrap break-words">
              {renderFormattedContent(content, isStreaming)}
              {isStreaming && (
                <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-[var(--color-accent-500)] align-middle motion-reduce:animate-none" />
              )}
            </p>
          )}
          {!isUser && <IntelligenceSourceList sources={sources} />}
        </div>
      </div>
    </div>
  );
}
