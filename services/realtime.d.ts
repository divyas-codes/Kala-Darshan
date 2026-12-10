import { NotificationType } from '../types';

export interface RealtimeEvent {
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  orderId?: string;
  productId?: string;
  isSample?: boolean;
  timestamp?: string;
}

export function emit(event: RealtimeEvent): void;
export function subscribe(callback: (event: RealtimeEvent) => void): () => void;
export function registerAudioUnlock(): void;
export function playNotificationChime(
  notificationId?: string,
  soundEnabled?: boolean
): Promise<boolean>;
export function emitSampleNotification(): void;
