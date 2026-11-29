/* src/components/projects/MentorMessagesCard.tsx */
import { MessageCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Avatar } from '../ui/Avatar';
import { MOCK_PROJECT_MENTOR_MESSAGES } from '@presentation/mocks/mockData';

interface MentorMessagesCardProps {
  projectId?: string;
}

export function MentorMessagesCard({ projectId = 'tp1' }: MentorMessagesCardProps) {
  const messages = MOCK_PROJECT_MENTOR_MESSAGES[projectId] || [];
  
  // Get the first message to show the count, or 0 if none
  const messageCount = messages.length;

  return (
    <Card className="p-6 bg-[var(--surface-base)] border-[var(--border-subtle)] shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MessageCircle size={20} style={{ color: 'var(--icon-default-color)' }} />
          <h3 className="font-bold text-[var(--text-primary)]">Mensajes del mentor</h3>
        </div>
        {messageCount > 0 && (
          <span 
            className="w-5 h-5 text-[var(--text-inverse)] text-[10px] font-bold flex items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--icon-default-color)' }}
          >
            {messageCount}
          </span>
        )}
      </div>
      
      <div className="flex flex-col gap-8">
        {messages.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] italic text-center py-4">No hay mensajes recientes.</p>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar src={msg.avatar} fallback={msg.sender[0]} size="sm" />
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-[var(--text-primary)]">{msg.sender}</span>
                  </div>
                </div>
                <span className="text-[10px] text-[var(--text-primary)] font-medium">{msg.date}</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed pl-12">
                {msg.text}
              </p>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
