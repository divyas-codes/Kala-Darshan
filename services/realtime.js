/**
 * Real-time notification event bus, Web Audio API chime synthesis,
 * and explicit demo-only sample dispatcher for Kaladarshan.
 *
 * NOTE FOR BACKEND INTEGRATION:
 * The real Spring Boot Java backend can later send these exact events through
 * a WebSocket (Spring WebSocket / STOMP) or Server-Sent Events (SseEmitter)
 * connection into this service's emit(event) pipeline without changing the UI.
 */

const subscribers = new Set();
const playedNotificationIds = new Set();

let audioCtx = null;
let userInteracted = false;
let unlockListenerRegistered = false;

/**
 * Registers a one-time user-gesture listener so AudioContext is only created
 * after the user's first tap, click, or keypress (never on page load).
 */
export function registerAudioUnlock() {
  if (typeof window === 'undefined' || unlockListenerRegistered) return;
  unlockListenerRegistered = true;

  const handleFirstGesture = () => {
    userInteracted = true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx && !audioCtx) {
      try {
        audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
      } catch {
        audioCtx = null;
      }
    } else if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  };

  window.addEventListener('pointerdown', handleFirstGesture, {
    once: true,
    passive: true,
  });
  window.addEventListener('keydown', handleFirstGesture, {
    once: true,
    passive: true,
  });
}

/**
 * Plays a gentle two-tone sine chime (~0.4 seconds) using Web Audio API.
 * - Never creates AudioContext or plays sound before user's first tap/click.
 * - Resumes AudioContext if suspended.
 * - Never plays the same notification ID's sound twice.
 */
export async function playNotificationChime(notificationId, soundEnabled = true) {
  if (!soundEnabled || !userInteracted || typeof window === 'undefined') {
    return false;
  }
  if (notificationId && playedNotificationIds.has(notificationId)) {
    return false;
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return false;

  try {
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    if (notificationId) {
      playedNotificationIds.add(notificationId);
    }

    const now = audioCtx.currentTime;

    // Soft tone 1 (C5 ~523.25 Hz)
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now);
    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.exponentialRampToValueAtTime(0.075, now + 0.03);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    osc1.start(now);
    osc1.stop(now + 0.23);

    // Soft tone 2 (E5 ~659.25 Hz) overlapping slightly, total ~0.42s
    const osc2 = audioCtx.createOscillator();
    const gain2 = audioCtx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(659.25, now + 0.14);
    gain2.gain.setValueAtTime(0.0001, now + 0.14);
    gain2.gain.exponentialRampToValueAtTime(0.065, now + 0.18);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc2.connect(gain2);
    gain2.connect(audioCtx.destination);
    osc2.start(now + 0.14);
    osc2.stop(now + 0.43);

    return true;
  } catch {
    return false;
  }
}

/**
 * Emits a real-time notification event to all active subscribers.
 * No automatic timers or background polling exist in this module.
 * @param {object} event
 */
export function emit(event) {
  if (!event || !event.type) return;
  const payload = {
    ...event,
    timestamp: event.timestamp || new Date().toISOString(),
  };
  subscribers.forEach((callback) => {
    try {
      callback(payload);
    } catch {
      // Isolate subscriber errors so remaining listeners still receive events.
    }
  });
}

/**
 * Subscribes to real-time notification events and returns an unsubscribe cleanup.
 * @param {(event: any) => void} callback
 * @returns {() => void}
 */
export function subscribe(callback) {
  if (typeof callback !== 'function') {
    return () => {};
  }
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}

const SAMPLE_EVENTS = [
  {
    type: 'order_confirmed',
    title: 'Sample · Order AC-2026-4812 Confirmed',
    message: 'Raghavendra Kumawat confirmed your Blue Pottery order in Jaipur.',
    link: '/orders',
    orderId: 'AC-2026-4812',
  },
  {
    type: 'order_shipped',
    title: 'Sample · Order AC-2026-4812 Shipped',
    message: 'Insured craft parcel departed Jaipur hub via BlueDart Heritage Express.',
    link: '/orders',
    orderId: 'AC-2026-4812',
  },
  {
    type: 'wishlist_price_drop',
    title: 'Sample · Wishlist Price Drop',
    message: 'Banarasi Kadwa Katan Silk Dupatta is now ₹8,200 in Madanpura Loom Collective.',
    link: '/product/prod-7',
    productId: 'prod-7',
  },
  {
    type: 'refund_processed',
    title: 'Sample · Refund Processed',
    message: 'Your return refund has been initiated to your original UPI account.',
    link: '/returns',
  },
];

let sampleCursor = 0;

/**
 * Explicitly emits a single sample notification only when Demo mode is ON
 * and the user clicks "Send sample notification" in Account settings.
 */
export function emitSampleNotification() {
  const sample = SAMPLE_EVENTS[sampleCursor % SAMPLE_EVENTS.length];
  sampleCursor += 1;
  emit({
    ...sample,
    isSample: true,
    timestamp: new Date().toISOString(),
  });
}
