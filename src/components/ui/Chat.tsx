import { useRef, useEffect, useState } from 'react';
import { Send, Smile, Circle } from 'lucide-react';
import { Avatar } from './Avatar.tsx';
import { Input } from './Input.tsx';
import { Button } from './Button.tsx';
import { ChatAttachment } from './ChatAttachment.tsx';
import { cn } from '../../lib/utils.ts';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
}

interface ChatProps {
  messages: ChatMessage[];
  onSendMessage: (content: string) => void;
  currentUserId: string;
  placeholder?: string;
  header?: React.ReactNode;
  className?: string;
}

export function Chat({ 
  messages, 
  onSendMessage, 
  currentUserId, 
  placeholder = "Escribe un mensaje...", 
  header,
  className 
}: ChatProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [messageInput, setMessageInput] = useState('');

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!messageInput.trim()) return;
    onSendMessage(messageInput);
    setMessageInput('');
  };

  return (
    <div className={cn("flex flex-col h-full bg-[var(--surface-base)] overflow-hidden", className)}>
      {/* Optional Header */}
      {header}

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 flex flex-col gap-4 md:gap-5 custom-scrollbar-minimal bg-[var(--surface-subtle)]/40"
      >
        {messages.length > 0 ? (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <div key={msg.id} className={cn("flex items-end gap-3", isMe && "flex-row-reverse")}>
                {!isMe && <Avatar src={msg.senderAvatar} fallback={msg.senderName.substring(0, 2)} className="w-8 h-8 shrink-0" />}
                <div className={cn(
                  "flex flex-col gap-1 max-w-[80%] md:max-w-[65%] lg:max-w-[55%]",
                  isMe ? "items-end" : "items-start"
                )}>
                  {!isMe && <span className="text-[10px] font-black text-[var(--text-primary)] uppercase ml-2 tracking-wider">{msg.senderName}</span>}
                  <div className={cn(
                    "px-4 py-3 rounded-[18px] text-sm font-medium shadow-sm",
                    isMe 
                      ? "bg-[var(--color-brand-700)] text-white rounded-br-sm" 
                      : "bg-[var(--surface-base)] text-[var(--text-primary)] rounded-bl-sm border border-[var(--border-subtle)]"
                  )}>
                    {msg.content}
                  </div>
                  <span className="text-[9px] font-bold text-[var(--text-muted)] mt-0.5 px-1">{msg.timestamp}</span>
                </div>
              </div>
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
      <div className="p-3 md:p-5 border-t border-[var(--border-subtle)] bg-[var(--surface-base)] shrink-0">
        <div className="flex items-center gap-2 md:gap-3">
          <ChatAttachment onSelect={(type) => console.log('Selected attachment type:', type)} />
          
          <div className="relative flex-1">
            <Input 
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={placeholder} 
              className="pr-12 h-11 md:h-12 rounded-2xl bg-[var(--surface-subtle)] border-[var(--border-default)] shadow-sm focus:bg-[var(--surface-base)] transition-all"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] cursor-pointer hover:text-[var(--color-brand-600)] transition-colors">
              <Smile size={20} />
            </div>
          </div>
          
          <Button 
            onClick={handleSend}
            disabled={!messageInput.trim()}
            size="sm" 
            className={cn(
              "w-11 h-11 md:w-12 md:h-12 p-0 rounded-2xl shadow-lg transition-all transform active:scale-95 shrink-0",
              messageInput.trim() 
                ? "bg-[var(--color-brand-700)] hover:bg-[var(--color-brand-800)] text-white" 
                : "bg-[var(--surface-subtle)] text-[var(--text-disabled)]"
            )}
          >
            <Send size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}
