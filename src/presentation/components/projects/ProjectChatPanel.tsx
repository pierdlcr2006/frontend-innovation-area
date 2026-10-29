import { useState } from 'react';
import { container } from '@infrastructure/di/container';
import { Chat, type ChatMessage, type ChatMessageAttachment } from '../ui/Chat';
import { Skeleton } from '../ui/Skeleton';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { useProjectMessages } from '../../hooks/projects/useProjectMessages';

const time = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

interface ProjectChatPanelProps {
  projectId: string | null;
  currentUserId: string;
  header?: React.ReactNode;
  placeholder?: string;
}

// Conversación privada mentor-equipo del proyecto (sondeo cada 5 s, hasta 3 adjuntos).
export function ProjectChatPanel({ projectId, currentUserId, header, placeholder }: ProjectChatPanelProps) {
  const chat = useProjectMessages(projectId);
  const [feedback, setFeedback] = useState<string | null>(null);

  const messages: ChatMessage[] = chat.messages.map((m) => ({
    id: m.id,
    senderId: m.authorId,
    senderName: m.authorName,
    senderAvatar: '',
    content: m.text,
    timestamp: time(m.createdAt),
    attachments: m.attachments.map((a) => ({ id: a.id, fileName: a.fileName })),
  }));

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
