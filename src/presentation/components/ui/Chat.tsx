import { Fragment, useRef, useEffect, useState } from 'react';
import { Send, Smile, Circle, Paperclip, Download, Eye, FileText } from 'lucide-react';
import { Avatar } from './Avatar.tsx';
import { Input } from './Input.tsx';
import { Button } from './Button.tsx';
import { ChatAttachment } from './ChatAttachment.tsx';
import { cn } from '@shared/utils';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
  dateLabel?: string;
  attachments?: ChatMessageAttachment[];
}

export interface ChatMessageAttachment {
  id: string;
  fileName: string;
  size?: number;
}

export function ChatFile({ file, onDownload, onPreview }: { file: ChatMessageAttachment; onDownload: () => void; onPreview?: () => void }) {
  const extension = file.fileName.split('.').at(-1)?.toUpperCase() ?? '';
  const type = file.fileName.includes('.') && extension.length <= 5 ? extension : '';
  const tone = type === 'PDF' ? 'bg-[color-mix(in_srgb,var(--btn-danger-hover)_68%,var(--color-brand-600))] text-[var(--text-inverse)]'
    : ['XLS', 'XLSX', 'CSV'].includes(type) ? 'bg-[var(--color-success-bg)]'
    : 'bg-[var(--color-info-bg)]';
  const size = file.size === undefined ? '' : file.size < 1024
    ? `${file.size} B`
    : file.size < 1024 ** 2
      ? `${Math.round(file.size / 1024)} KB`
      : `${(file.size / 1024 ** 2).toLocaleString('es-PE', { maximumFractionDigits: 1 })} MB`;

  return (
    <div className="flex min-h-12 w-full items-center gap-2 py-2 text-sm text-[var(--text-primary)]">
      <span aria-hidden="true" className={cn('grid size-9 shrink-0 place-items-center rounded-[var(--radius-sm)] text-[10px] font-bold', tone)}>
        {type || <FileText size={16} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block [overflow-wrap:anywhere]">{file.fileName}</span>
        {size && <span className="block text-xs text-[var(--text-muted)]">{size}</span>}
      </span>
      {onPreview && <Button type="button" variant="ghost" size="sm" aria-label={`Vista previa de ${file.fileName}`} onClick={onPreview} className="size-10 shrink-0 p-0"><Eye size={17} aria-hidden="true" /></Button>}
      <Button type="button" variant="ghost" size="sm" aria-label={`Descargar ${file.fileName}`} onClick={onDownload} className="size-10 shrink-0 p-0"><Download size={17} aria-hidden="true" /></Button>
    </div>
  );
}

interface ChatProps {
  messages: ChatMessage[];
  // Si devuelve una promesa que falla, el texto y los archivos se conservan para reintentar.
  onSendMessage: (content: string, files?: File[]) => void | Promise<void>;
  currentUserId: string;
  allowFiles?: boolean;
  maxFiles?: number;
  onPreviewAttachment?: (messageId: string, attachment: ChatMessageAttachment) => void;
  onOpenAttachment?: (messageId: string, attachment: ChatMessageAttachment) => void;
  placeholder?: string;
  header?: React.ReactNode;
  className?: string;
  compact?: boolean;
  advisorLayout?: boolean;
}

export function Chat({
  messages,
  onSendMessage,
  currentUserId,
  allowFiles = false,
  maxFiles = 3,
  onOpenAttachment,
  onPreviewAttachment,
  placeholder = "Escribe un mensaje...",
  header,
  className,
  compact = false,
  advisorLayout = false,
}: ChatProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [messageInput, setMessageInput] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!messageInput.trim()) return;
    try {
      await onSendMessage(messageInput, files.length ? files : undefined);
      setMessageInput('');
      setFiles([]);
    } catch {
      // El componente padre informa el error; se conserva el borrador.
    }
  };

  return (
    <div className={cn("flex h-full flex-col overflow-hidden", !compact && "bg-[var(--surface-base)]", className)}>
      {/* Optional Header */}
      {header}

      {/* Messages Area */}
      <div
        ref={scrollRef}
        className={cn("flex flex-1 flex-col gap-4 overflow-y-auto p-4 md:gap-5", compact ? "md:px-6" : "custom-scrollbar-minimal bg-[var(--surface-subtle)]/40 md:p-6 lg:p-8")}
      >
        {messages.length > 0 ? (
          messages.map((msg, index) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <Fragment key={msg.id}>
                {compact && msg.dateLabel && msg.dateLabel !== messages[index - 1]?.dateLabel && (
                  <div className="flex items-center gap-3 text-xs font-medium text-[var(--text-secondary)] before:h-px before:flex-1 before:bg-[var(--border-default)] after:h-px after:flex-1 after:bg-[var(--border-default)]">
                    <span className="rounded-full bg-[var(--surface-subtle)] px-3 py-1">{msg.dateLabel}</span>
                  </div>
                )}
                <div className={cn("flex gap-3", compact ? "items-start" : "items-end", isMe && "flex-row-reverse")}>
                  {((compact && !advisorLayout) || !isMe) && (
                    <Avatar
                      src={msg.senderAvatar}
                      fallback={compact ? msg.senderName.trim().split(/\s+/).slice(0, 2).map((name) => name.charAt(0)).join('').toUpperCase() : msg.senderName.substring(0, 2)}
                      className={cn("size-8 shrink-0", compact && isMe && "bg-[var(--color-brand-700)] [&>span]:text-[var(--text-inverse)]")}
                    />
                  )}
                  <div className={cn(
                    "flex min-w-0 flex-col gap-1",
                    advisorLayout ? "max-w-[calc(100%-2.75rem)] sm:max-w-[80%]" : "max-w-[80%] md:max-w-[65%] lg:max-w-[55%]",
                    isMe ? "items-end" : "items-start"
                  )}>
                    {compact && !advisorLayout ? (
                      <div className="flex flex-wrap items-baseline gap-x-2 text-xs">
                        <span className="font-semibold text-[var(--text-primary)]">{msg.senderName}</span>
                        {msg.timestamp && <span className="text-[var(--text-muted)]">{msg.timestamp}</span>}
                      </div>
                    ) : !compact && !isMe && <span className="text-[10px] font-black text-[var(--text-primary)] uppercase ml-2 tracking-wider">{msg.senderName}</span>}
                    <div className={cn(
                      compact ? cn(
                        "min-w-0 max-w-full whitespace-pre-wrap break-words rounded-[var(--radius-md)] px-3 py-2 text-sm leading-relaxed text-[var(--text-primary)]",
                        isMe ? "bg-[var(--color-brand-200)]" : "bg-[var(--surface-subtle)]",
                      ) : "px-4 py-3 rounded-[18px] text-sm font-medium shadow-sm",
                      !compact && (isMe
                        ? "bg-[var(--color-brand-700)] text-white rounded-br-sm"
                        : "bg-[var(--surface-base)] text-[var(--text-primary)] rounded-bl-sm border border-[var(--border-subtle)]")
                    )}>
                      {msg.content}
                      {advisorLayout && msg.timestamp && <span className="block text-right text-xs text-[var(--text-secondary)]">{msg.timestamp}</span>}
                      {msg.attachments?.map((attachment) => advisorLayout ? (
                        <div key={attachment.id} className="mt-2 border-t border-[var(--border-default)]"><ChatFile file={attachment} onDownload={() => onOpenAttachment?.(msg.id, attachment)} onPreview={onPreviewAttachment && (() => onPreviewAttachment(msg.id, attachment))} /></div>
                      ) : (
                        <button
                          key={attachment.id}
                          type="button"
                          onClick={() => onOpenAttachment?.(msg.id, attachment)}
                          className={cn("mt-2 flex min-h-8 w-full cursor-pointer items-center gap-2 break-all rounded-[var(--radius-md)] border border-current/20 px-2 py-1 text-left text-xs underline-offset-2 hover:underline", compact && "min-h-11 bg-[var(--surface-base)] px-3")}
                          aria-label={compact ? `Descargar ${attachment.fileName}` : undefined}
                        >
                          {compact ? <FileText size={16} className="shrink-0" aria-hidden="true" /> : <Paperclip size={12} className="shrink-0" aria-hidden="true" />}
                          {attachment.fileName}
                          {compact && <Download size={16} className="ml-auto shrink-0" aria-hidden="true" />}
                        </button>
                      ))}
                    </div>
                    {!compact && <span className="text-[9px] font-bold text-[var(--text-muted)] mt-0.5 px-1">{msg.timestamp}</span>}
                  </div>
                </div>
              </Fragment>
            );
          })
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-[var(--text-muted)] gap-3">
             <Circle size={40} className="text-[var(--border-subtle)]" fill="currentColor" />
             <p className="text-sm font-semibold">No hay mensajes en este chat todavía.</p>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className={cn("shrink-0 border-t border-[var(--border-default)]", compact ? (advisorLayout ? "p-3" : "py-3") : "bg-[var(--surface-base)] p-3 md:p-5")}>
        {files.length > 0 && (
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {files.map((file) => (
              <span key={file.name} className="max-w-full break-all rounded-full bg-[var(--surface-subtle)] px-3 py-1 text-xs text-[var(--text-secondary)]">{file.name}</span>
            ))}
            <button type="button" onClick={() => setFiles([])} className="cursor-pointer text-xs font-bold text-[var(--text-muted)] underline">Quitar</button>
          </div>
        )}
        <div className="flex items-center gap-2 md:gap-3">
          {!compact && <ChatAttachment onSelect={() => { if (allowFiles) fileInput.current?.click(); }} />}
          {allowFiles && (
            <input
              ref={fileInput}
              type="file"
              multiple
              hidden
              accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx,.zip"
              onChange={(e) => { setFiles(Array.from(e.target.files ?? []).slice(0, maxFiles)); e.target.value = ''; }}
            />
          )}

          <div className={cn("relative min-w-0 flex-1", compact && "flex items-center rounded-[var(--radius-md)] border border-[var(--border-default)] focus-within:border-[var(--border-brand)]")}>
            {compact && allowFiles && (
              <Button type="button" variant="ghost" aria-label="Adjuntar archivos" onClick={() => fileInput.current?.click()} className="h-11 w-11 shrink-0 rounded-[var(--radius-md)] p-0">
                <Paperclip size={18} aria-hidden="true" />
              </Button>
            )}
            <Input
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void handleSend()}
              placeholder={placeholder}
              aria-label={compact ? "Mensaje" : undefined}
              className={compact
                ? "h-11 rounded-[var(--radius-md)] px-2 text-sm [box-shadow:none]!"
                : "pr-12 h-11 md:h-12 rounded-2xl bg-[var(--surface-subtle)] border-[var(--border-default)] shadow-sm focus:bg-[var(--surface-base)] transition-all"}
            />
            {!compact && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] cursor-pointer hover:text-[var(--color-brand-600)] transition-colors">
                <Smile size={20} />
              </div>
            )}
          </div>

          <Button
            type="button"
            aria-label="Enviar"
            variant={compact ? "navy" : "primary"}
            onClick={() => void handleSend()}
            disabled={!messageInput.trim()}
            size="sm"
            className={cn(
              advisorLayout && "mentor-raised-action mentor-raised-action--navy",
              compact ? "h-11 shrink-0 rounded-[var(--radius-md)] px-3 text-sm normal-case tracking-normal md:px-5" : "w-11 h-11 md:w-12 md:h-12 p-0 rounded-2xl shadow-lg transition-all transform active:scale-95 shrink-0",
              !compact && (messageInput.trim()
                ? "bg-[var(--color-brand-700)] hover:bg-[var(--color-brand-800)] text-white"
                : "bg-[var(--surface-subtle)] text-[var(--text-disabled)]")
            )}
          >
            {compact ? "Enviar" : <Send size={18} />}
          </Button>
        </div>
      </div>
    </div>
  );
}
