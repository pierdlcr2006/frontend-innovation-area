import { User, SendHorizontal } from 'lucide-react';
import { cn } from '@shared/utils';
import { LoadingLines } from '../../ui/LoadingLines';
import { IntelligenceReasoning } from './IntelligenceReasoning';
import type { ChatMessageRole } from '@domain';

interface IntelligenceMessageBubbleProps {
  role: ChatMessageRole;
  content: string;
  isStreaming?: boolean;
  /** Enviar a la IA al pulsar una pregunta sugerida (viñeta que termina en "?"). */
  onAskSuggestion?: (text: string) => void;
}

// Quita marcadores de markdown sueltos (negritas, cursivas, encabezados, código)
// para mostrar texto limpio sin caracteres como ###, ** o *.
function cleanInline(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*#`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Versión para el streaming: conserva los saltos de línea y convierte viñetas en
// "• ", quitando los caracteres de markdown.
function stripMarkdown(text: string): string {
  return text
    .split('\n')
    .map((line) => {
      const noHeader = line.replace(/^\s*#{1,6}\s+/, '');
      const bulleted = noHeader.replace(/^(\s*)[*-]\s+/, '$1• ');
      return cleanInline(bulleted);
    })
    .join('\n');
}

type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'bullet'; text: string }
  | { kind: 'question'; text: string };

// Encabezado de la sección que va al desplegable. El modelo la titula de varias
// formas: "Razonamiento", "Razonamiento y fuente(s)", "Fuentes", "Fuentes de
// información", con o sin **negrita**, ## o dos puntos. Debe ser un encabezado de
// línea (solo la etiqueta) o llevar dos puntos, para no confundir una frase que
// empiece con "Fuentes ...".
const REASONING_HEADER = /^\s*#{0,6}\s*\**\s*(?:razonamiento(?:\s+y\s+fuentes?)?|fuentes?(?:\s+de\s+informaci[oó]n)?)\s*\**\s*(:)?\s*(.*)$/i;

// Si la línea es el encabezado de la sección, devuelve el texto que venga en la
// misma línea tras los dos puntos (o ''); si no lo es, devuelve null.
function reasoningHeaderRest(line: string): string | null {
  const match = line.match(REASONING_HEADER);
  if (!match) return null;
  const hasColon = Boolean(match[1]);
  const rest = (match[2] ?? '').trim();
  // Encabezado válido: línea = solo etiqueta, o etiqueta seguida de dos puntos.
  if (rest.length === 0 || hasColon) return rest;
  return null;
}

// Separa la sección de razonamiento/fuente (va en un desplegable) del resto.
function splitReasoning(content: string): { main: string; reasoning: string | null } {
  const lines = content.split('\n');
  let idx = -1;
  let afterLabel = '';
  for (let i = 0; i < lines.length; i += 1) {
    const rest = reasoningHeaderRest(lines[i]);
    if (rest !== null) {
      idx = i;
      afterLabel = rest;
      break;
    }
  }
  if (idx === -1) return { main: content, reasoning: null };
  const main = lines.slice(0, idx).join('\n').trim();
  const rest = lines.slice(idx + 1).join('\n').trim();
  const reasoning = [afterLabel, rest].filter(Boolean).join('\n').trim();
  return { main, reasoning: reasoning || null };
}

function parseBlocks(content: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of content.split('\n')) {
    const line = raw.trim();
    if (!line) continue;

    const heading = line.match(/^#{1,6}\s+(.*)$/);
    if (heading) {
      const text = cleanInline(heading[1]);
      if (text) blocks.push({ kind: 'heading', text });
      continue;
    }

    // Viñetas (*, -, •) y listas numeradas (1. / 2) ) — las que terminan en "?"
    // se tratan como preguntas sugeridas (botones).
    const bullet = line.match(/^(?:[*\-•]|\d{1,2}[.)])\s+(.*)$/);
    if (bullet) {
      const text = cleanInline(bullet[1]);
      if (!text) continue;
      blocks.push({ kind: text.endsWith('?') ? 'question' : 'bullet', text });
      continue;
    }

    const text = cleanInline(line);
    if (text) blocks.push({ kind: 'text', text });
  }
  return blocks;
}

/**
 * Burbuja de un mensaje del chat IA. El usuario a la derecha (color de marca); el
 * asistente a la izquierda con avatar de bot. Las respuestas se muestran sin
 * caracteres de markdown y las preguntas sugeridas se renderizan como botones que
 * vuelven a consultar a la IA.
 */
export function IntelligenceMessageBubble({ role, content, isStreaming = false, onAskSuggestion }: IntelligenceMessageBubbleProps) {
  const isUser = role === 'USER';

  const renderBody = () => {
    if (content === '' && isStreaming) {
      return (
        <div className="flex min-h-[24px] items-center py-1">
          <LoadingLines />
        </div>
      );
    }

    if (isUser) {
      return <p className="whitespace-pre-wrap break-words">{content}</p>;
    }

    if (isStreaming) {
      return (
        <p className="whitespace-pre-wrap break-words">
          {stripMarkdown(content)}
          <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-[var(--color-accent-500)] align-middle motion-reduce:animate-none" />
        </p>
      );
    }

    // Respuesta final del asistente: bloques limpios + preguntas como botones +
    // desplegable con el razonamiento/fuente (si la respuesta lo incluye).
    const { main, reasoning } = splitReasoning(content);
    const blocks = parseBlocks(main);
    return (
      <div className="space-y-[var(--space-2)]">
        {blocks.map((block, index) => {
          if (block.kind === 'heading') {
            return <p key={index} className="font-black text-[var(--text-primary)]">{block.text}</p>;
          }
          if (block.kind === 'bullet') {
            return (
              <div key={index} className="flex gap-2">
                <span className="select-none text-[var(--color-accent-600)]">•</span>
                <span className="break-words">{block.text}</span>
              </div>
            );
          }
          if (block.kind === 'question') {
            return (
              <button
                key={index}
                type="button"
                onClick={() => onAskSuggestion?.(block.text)}
                className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] text-left text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-brand-500)] hover:bg-[var(--color-brand-100)] cursor-pointer"
              >
                <span className="break-words">{block.text}</span>
                <SendHorizontal size={14} className="shrink-0 text-[var(--color-brand-500)]" aria-hidden="true" />
              </button>
            );
          }
          return <p key={index} className="whitespace-pre-wrap break-words">{block.text}</p>;
        })}
        {reasoning && <IntelligenceReasoning text={reasoning} />}
      </div>
    );
  };

  return (
    <div className={cn('flex items-start gap-[var(--space-3)]', isUser && 'flex-row-reverse')}>
      <div
        className={cn(
          'flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full',
          isUser
            ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-600)]'
            : 'border border-[var(--border-subtle)] bg-[var(--surface-base)]',
        )}
      >
        {isUser ? (
          <User size={20} aria-hidden="true" />
        ) : (
          <img src="/Icon-vektor.png" alt="Vektor" className="size-full object-cover" />
        )}
      </div>

      <div className={cn('flex min-w-0 max-w-[85%] flex-col gap-1 md:max-w-[75%]', isUser ? 'items-end' : 'items-start')}>
        <span className="px-1 text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
          {isUser ? 'Tú' : 'Vektor'}
        </span>
        <div
          className={cn(
            'w-full rounded-[var(--radius-lg)] px-[var(--space-4)] py-[var(--space-3)] text-[length:var(--text-sm)] font-medium leading-6 shadow-[var(--shadow-xs)] backdrop-blur-sm',
            isUser
              ? 'rounded-tr-sm bg-[var(--color-brand-600)]/90 text-[var(--text-inverse)]'
              : 'rounded-tl-sm border border-[var(--border-subtle)]/40 bg-[var(--surface-base)]/50 text-[var(--text-primary)]',
          )}
        >
          {renderBody()}
        </div>
      </div>
    </div>
  );
}
