import { useCallback, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { Chat, ChatFile, type ChatMessage, type ChatMessageAttachment } from '../ui/Chat';
import { Modal, ModalContent, ModalDescription, ModalTitle } from '@presentation/components/ui/Modal';
import { AdminProjectDocumentViewer } from '@presentation/components/admin/AdminProjectDocumentViewer';
import type { ProjectMessageAttachment } from '@domain';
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
  projectPicker?: React.ReactNode;
  collapseFiles?: boolean;
  advisor?: { id: string; photoUrl?: string | null };
}

// Conversación privada mentor-equipo del proyecto (sondeo cada 5 s, hasta 3 adjuntos).
export function ProjectChatPanel({ projectId, currentUserId, header, placeholder, compact = false, projectPicker, collapseFiles = false, advisor }: ProjectChatPanelProps) {
  const chat = useProjectMessages(projectId);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [preview, setPreview] = useState<ProjectMessageAttachment>();
  const previewPath = preview?.downloadPath;
  const loadPreview = useCallback((signal?: AbortSignal) =>
    previewPath ? container.messages.downloadAttachment.execute(previewPath, signal) : Promise.reject(new Error('Archivo no disponible.')),
  [previewPath]);
  const findAttachment = (messageId: string, attachment: ChatMessageAttachment) =>
    chat.messages.find((message) => message.id === messageId)?.attachments.find(({ id }) => id === attachment.id);

  const messages: ChatMessage[] = chat.messages.map((message) => {
    const date = new Date(message.createdAt);
    const hasDate = !Number.isNaN(date.getTime());

    return {
      id: message.id,
      senderId: message.authorId,
      senderName: message.authorName,
      senderAvatar: advisor?.id === message.authorId ? advisor?.photoUrl ?? '' : '',
      content: message.text,
      timestamp: hasDate ? (compact ? hour : dateTime).format(date) : '',
      dateLabel: compact && hasDate ? day.format(date) : undefined,
      attachments: message.attachments.map(({ id, fileName, size }) => ({ id, fileName, size })),
    };
  });

  const open = async (messageId: string, attachment: ChatMessageAttachment) => {
    const path = findAttachment(messageId, attachment)?.downloadPath;
    if (!path) { setFeedback('El archivo no está disponible.'); return; }
    try {
      const url = URL.createObjectURL(await container.messages.downloadAttachment.execute(path));
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.fileName;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setFeedback('No se pudo descargar el archivo. Si sigue sin estar disponible, pide que lo compartan de nuevo.');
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

  const conversation = (
    <div className="flex h-full min-h-0 flex-col">
      {chat.isLoading && header}
      {alert && <FeedbackAlert type="error" message={alert} onDismiss={() => setFeedback(null)} />}
      {chat.isLoading ? (
        <div className="flex flex-col gap-3 p-6">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-2/3" />)}</div>
      ) : (
        <Chat
          messages={messages}
          compact={compact}
          advisorLayout={Boolean(projectPicker)}
          onSendMessage={send}
          currentUserId={currentUserId}
          allowFiles
          onOpenAttachment={open}
          onPreviewAttachment={projectPicker ? (messageId, file) => setPreview(findAttachment(messageId, file)) : undefined}
          header={header}
          placeholder={placeholder}
        />
      )}
    </div>
  );

  if (!projectPicker) return conversation;

  const files = [...messages].reverse().flatMap((message) =>
    (message.attachments ?? []).map((file) => ({ messageId: message.id, file })));
  const fileList = files.length ? (
    <ul className="divide-y divide-[var(--border-subtle)]">
      {files.map(({ messageId, file }) => <li key={`${messageId}:${file.id}`}>
        <ChatFile file={file} onDownload={() => void open(messageId, file)} onPreview={() => setPreview(findAttachment(messageId, file))} />
      </li>)}
    </ul>
  ) : (
    <p className="text-sm text-[var(--text-muted)]">
      {chat.isLoading ? 'Cargando archivos…' : 'Aún no se han compartido archivos.'}
    </p>
  );

  return (
    <div className="grid h-[max(32rem,calc(100dvh-5rem))] min-w-0 grid-rows-[auto_minmax(0,1fr)] bg-[var(--surface-base)] lg:grid-cols-[minmax(0,1fr)_minmax(17rem,25%)] lg:grid-rows-[minmax(0,1fr)]">
      <section aria-label="Conversación con el asesor" className="order-2 min-h-0 min-w-0 overflow-hidden lg:order-1">
        {conversation}
      </section>
      <aside className="order-1 min-w-0 space-y-4 border-b border-[var(--border-default)] p-4 lg:order-2 lg:min-h-0 lg:overflow-y-auto lg:border-b-0 lg:border-l lg:p-5">
        {projectPicker}
        {collapseFiles ? (
          <details className="max-h-52 space-y-3 overflow-y-auto border-t border-[var(--border-default)] pt-3">
            <summary className="cursor-pointer font-bold">Archivos compartidos</summary>
            {fileList}
          </details>
        ) : (
          <section aria-label="Archivos compartidos" className="space-y-3 border-t border-[var(--border-default)] pt-4">
            <h2 className="text-lg font-bold">Archivos compartidos</h2>
            {fileList}
          </section>
        )}
      </aside>
      <Modal open={Boolean(preview)} onOpenChange={(open) => { if (!open) setPreview(undefined); }}>
        <ModalContent>
          <ModalTitle className="pr-10">Vista previa</ModalTitle>
          <ModalDescription className="sr-only">Documento compartido en la conversación.</ModalDescription>
          <div className="mt-3 min-h-0 overflow-y-auto">
            {preview && <AdminProjectDocumentViewer key={preview.id} document={preview} loadFile={loadPreview} />}
          </div>
        </ModalContent>
      </Modal>
    </div>
  );
}
