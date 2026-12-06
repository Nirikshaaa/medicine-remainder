export interface SystemNotificationResult {
  sent: boolean;
  reason?: 'unsupported' | 'denied' | 'default' | 'error';
}

let swRegistrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;

export function getServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return Promise.resolve(null);
  }
  if (!swRegistrationPromise) {
    swRegistrationPromise = navigator.serviceWorker
      .register('/sw.js')
      .catch(() => null);
  }
  return swRegistrationPromise;
}

export async function sendSystemNotification(
  title: string,
  options: { body: string; tag: string; requireInteraction?: boolean },
): Promise<SystemNotificationResult> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { sent: false, reason: 'unsupported' };
  }

  if (window.Notification.permission === 'denied') {
    return { sent: false, reason: 'denied' };
  }

  if (window.Notification.permission !== 'granted') {
    return { sent: false, reason: 'default' };
  }

  try {
    const reg = await getServiceWorkerRegistration();
    if (reg && typeof reg.showNotification === 'function') {
      await reg.showNotification(title, {
        body: options.body,
        tag: options.tag,
        requireInteraction: options.requireInteraction ?? true,
      });
      return { sent: true };
    }

    const notification = new window.Notification(title, {
      body: options.body,
      tag: options.tag,
      requireInteraction: options.requireInteraction ?? true,
    });
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
    return { sent: true };
  } catch {
    return { sent: false, reason: 'error' };
  }
}
