import { create } from 'zustand';
import type { AppNotification } from '@domain/entities/notification';

// Estado compartido entre la campana del Topbar y la página de notificaciones,
// para que el contador de no leídas quede sincronizado tras cada acción.
interface NotificationState {
  latest: AppNotification[];
  unreadCount: number;
  setSnapshot: (latest: AppNotification[], unreadCount: number) => void;
  pushLive: (notification: AppNotification) => void;
  markReadLocal: (notificationId: string) => void;
  removeLocal: (notificationId: string) => void;
  markAllReadLocal: () => void;
}

const LATEST_LIMIT = 8;

export const useNotificationStore = create<NotificationState>()((set) => ({
  latest: [],
  unreadCount: 0,
  setSnapshot: (latest, unreadCount) => set({ latest, unreadCount }),
  pushLive: (notification) => set((state) => {
    if (state.latest.some((n) => n.id === notification.id)) return state;
    return {
      latest: [notification, ...state.latest].slice(0, LATEST_LIMIT),
      unreadCount: state.unreadCount + (notification.read ? 0 : 1),
    };
  }),
  markReadLocal: (notificationId) => set((state) => {
    const target = state.latest.find((n) => n.id === notificationId);
    return {
      latest: state.latest.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
      unreadCount: target && !target.read ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
    };
  }),
  removeLocal: (notificationId) => set((state) => {
    const target = state.latest.find((n) => n.id === notificationId);
    return {
      latest: state.latest.filter((n) => n.id !== notificationId),
      unreadCount: target && !target.read ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
    };
  }),
  markAllReadLocal: () => set((state) => ({ latest: state.latest.map((n) => ({ ...n, read: true })), unreadCount: 0 })),
}));
