import { ArrowRightLeft, FolderMinus, FolderPlus, LogOut, Mail, MailCheck, MailX, PencilLine, Sparkles, UserMinus, Archive, Ban } from 'lucide-react';
import type { ReactNode } from 'react';

export const TEAM_ACTIVITY_COPY: Record<string, { label: string; icon: ReactNode }> = {
  TEAM_CREATED: { label: 'Equipo creado', icon: <Sparkles size={15} aria-hidden="true" /> },
  TEAM_UPDATED: { label: 'Datos actualizados', icon: <PencilLine size={15} aria-hidden="true" /> },
  MEMBER_INVITED: { label: 'Invitación enviada', icon: <Mail size={15} aria-hidden="true" /> },
  INVITATION_ACCEPTED: { label: 'Invitación aceptada', icon: <MailCheck size={15} aria-hidden="true" /> },
  INVITATION_REJECTED: { label: 'Invitación rechazada', icon: <MailX size={15} aria-hidden="true" /> },
  INVITATION_CANCELLED: { label: 'Invitación cancelada', icon: <Ban size={15} aria-hidden="true" /> },
  MEMBER_REMOVED: { label: 'Integrante retirado', icon: <UserMinus size={15} aria-hidden="true" /> },
  MEMBER_LEFT: { label: 'Integrante salió', icon: <LogOut size={15} aria-hidden="true" /> },
  ROLE_CHANGED: { label: 'Cambio de rol', icon: <ArrowRightLeft size={15} aria-hidden="true" /> },
  PROJECT_LINKED: { label: 'Proyecto vinculado', icon: <FolderPlus size={15} aria-hidden="true" /> },
  PROJECT_UNLINKED: { label: 'Proyecto desvinculado', icon: <FolderMinus size={15} aria-hidden="true" /> },
  TEAM_ARCHIVED: { label: 'Equipo archivado', icon: <Archive size={15} aria-hidden="true" /> },
};

export const TEAM_ACTIVITY_TYPE_OPTIONS = Object.entries(TEAM_ACTIVITY_COPY).map(([value, copy]) => ({ value, label: copy.label }));
