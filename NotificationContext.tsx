import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  playNotificationChime,
  registerAudioUnlock,
  subscribe,
} from '../services/realtime.js';
import { AppNotification, NotificationType } from '../types';
import { useAppContext } from './AppContext';

export interface AddNotificationInput {
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  orderId?: string;
  productId?: string;
}

interface NotificationContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  isBellPulsing: boolean;
  addNotification: (input: AddNotificationInput) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined
);

function getToastVariant(
  type: NotificationType
): 'default' | 'success' | 'warning' | 'error' {
  switch (type) {
    case 'order_cancelled':
      return 'warning';
    case 'order_placed':
    case 'order_confirmed':
    case 'order_delivered':
    case 'refund_processed':
    case 'wishlist_back_in_stock':
      return 'success';
    default:
      return 'default';
  }
}

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { state, showToast } = useAppContext();
  // Starts empty on page load: no notification may appear on its own or on load.
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isBellPulsing, setIsBellPulsing] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;

  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const pulseTimeoutRef = useRef<number | null>(null);

  // Unlock Web Audio API only after user's first tap, click, or keydown.
  useEffect(() => {
    registerAudioUnlock();
    return () => {
      if (pulseTimeoutRef.current !== null) {
        window.clearTimeout(pulseTimeoutRef.current);
      }
    };
  }, []);

  const triggerBellPulse = useCallback(() => {
    setIsBellPulsing(true);
    if (pulseTimeoutRef.current !== null) {
      window.clearTimeout(pulseTimeoutRef.current);
    }
    pulseTimeoutRef.current = window.setTimeout(() => {
      setIsBellPulsing(false);
      pulseTimeoutRef.current = null;
    }, 1600);
  }, []);

  const addNotification = useCallback(
    (input: AddNotificationInput) => {
      const settings = stateRef.current.user.notifications;
      const typeEnabled = settings[input.type];
      if (!typeEnabled) return;

      const item: AppNotification = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: input.type,
        title: input.title,
        message: input.message,
        createdAt: new Date().toISOString(),
        read: false,
        link: input.link,
        orderId: input.orderId,
        productId: input.productId,
      };

      setNotifications((prev) => [item, ...prev]);

      showToastRef.current({
        title: item.title,
        description: item.message,
        variant: getToastVariant(item.type),
      });

      triggerBellPulse();
      void playNotificationChime(item.id, settings.soundEnabled);
    },
    [triggerBellPulse]
  );

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.map((n) => (n.read ? n : { ...n, read: true }))
    );
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  useEffect(() => {
    const unsubscribe = subscribe((event) => {
      if (event.isSample && !stateRef.current.user.notifications.demoMode) {
        return;
      }

      if (event.title && event.message) {
        addNotification({
          type: event.type,
          title: event.title,
          message: event.message,
          link: event.link,
          orderId: event.orderId,
          productId: event.productId,
        });
      }
    });

    return unsubscribe;
  }, [addNotification]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      isBellPulsing,
      addNotification,
      markAsRead,
      markAllAsRead,
      clearAll,
    }),
    [
      notifications,
      unreadCount,
      isBellPulsing,
      addNotification,
      markAsRead,
      markAllAsRead,
      clearAll,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error(
      'useNotifications must be used within NotificationProvider'
    );
  }
  return ctx;
}
