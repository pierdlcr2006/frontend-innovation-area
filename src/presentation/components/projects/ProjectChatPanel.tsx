import { useState } from 'react';
import { container } from '@infrastructure/di/container';
import { Chat, type ChatMessage, type ChatMessageAttachment } from '../ui/Chat';
import { Skeleton } from '../ui/Skeleton';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { useProjectMessages } from '../../hooks/projects/useProjectMessages';

const dateTime = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const hour = new Intl.DateTimeFormat('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false });
const day = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });

interface ProjectChatPanelProps {
  projectId: string | null;
  currentUserId: string;
  header?: React.ReactNode;
  placeholder?: string;
  compact?: boolean;
}

// Conversación privada mentor-equipo del proyecto (sondeo cada 5 s, hasta 3 adjuntos).
export function ProjectChatPanel({ projectId, currentUserId, header, placeholder, compact = false }: ProjectChatPanelProps) {
  const chat = useProjectMessages(projectId);
  const [feedback, setFeedback] = useState<string | null>(null);

  const messages: ChatMessage[] = chat.messages.map((message) => {
    const date = new Date(message.createdAt);
    const hasDate = !Number.isNaN(date.getTime());

    return {
      id: message.id,
      senderId: message.authorId,
      senderName: message.authorName,
      senderAvatar: '',
      content: message.text,
      timestamp: hasDate ? (compact ? hour : dateTime).format(date) : '',
      dateLabel: compact && hasDate ? day.format(date) : undefined,
      attachments: message.attachments.map(({ id, fileName }) => ({ id, fileName })),
    };
  });

  const open = async (messageId: string, attachment: ChatMessageAttachment) => {
    const path = chat.messages.find((m) => m.id === messageId)?.attachments.find((a) => a.id === attachment.id)?.downloadPath;
    if (!path) return;
    try {
      const url = URL.createObjectURL(await container.messages.downloadAttachment.execute(path));
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.fileName;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setFeedback('No se pudo descargar el archivo.');
    }
  };

  const send = async (text: string, files?: File[]) => {
    try {
      await chat.send(text, files);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'No se pudo enviar el mensaje.');
      throw err;
    }
  };

  const alert = feedback ?? chat.error;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {alert && <FeedbackAlert type="error" message={alert} onDismiss={() => setFeedback(null)} />}
      {chat.isLoading ? (
        <div className="flex flex-col gap-3 p-6">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-2/3" />)}</div>
      ) : (
        <Chat
          messages={messages}
          compact={compact}
          onSendMessage={send}
          currentUserId={currentUserId}
          allowFiles
          onOpenAttachment={open}
          header={header}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}
