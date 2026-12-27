import webpush from 'web-push';

// Hanya layanan push resmi, supaya server tidak bisa disuruh mengirim ke alamat sembarang.
const PUSH_HOSTS = ['fcm.googleapis.com', '.push.apple.com', '.push.services.mozilla.com', '.notify.windows.com'];

export function isValidSubscription(sub) {
  try {
    const { protocol, hostname } = new URL(sub.endpoint);
    return (
      protocol === 'https:' &&
      PUSH_HOSTS.some((h) => (h.startsWith('.') ? hostname.endsWith(h) : hostname === h)) &&
      typeof sub.keys?.p256dh === 'string' &&
      typeof sub.keys?.auth === 'string'
    );
  } catch {
    return false;
  }
}

export function sendPush(subscription, payload) {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) throw new Error('Kunci VAPID belum diatur di server');
  return webpush.sendNotification(subscription, JSON.stringify(payload), {
    vapidDetails: {
      subject: VAPID_SUBJECT || 'mailto:admin@example.com',
      publicKey: VAPID_PUBLIC_KEY,
      privateKey: VAPID_PRIVATE_KEY,
    },
    TTL: 6 * 60 * 60,
  });
}
