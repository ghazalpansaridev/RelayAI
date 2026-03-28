import { logEvent } from 'firebase/analytics';
import { getAnalyticsInstance, initFirebase } from './firebaseClient';

let ready = false;

export async function ensureAnalytics() {
  if (ready) return;
  await initFirebase();
  ready = true;
}

/**
 * @param {string} eventName
 * @param {Record<string, unknown>} [params]
 */
export async function trackEvent(eventName, params = {}) {
  await ensureAnalytics();
  const analytics = getAnalyticsInstance();
  if (!analytics) return;
  try {
    logEvent(analytics, eventName, params);
  } catch {
    /* ignore */
  }
}

/**
 * @param {Error} error
 * @param {Record<string, unknown>} [context]
 */
export function logException(error, context = {}) {
  if (typeof window === 'undefined') return;
  void (async () => {
    await ensureAnalytics();
    const analytics = getAnalyticsInstance();
    if (!analytics) return;
    try {
      logEvent(analytics, 'exception', {
        description: error?.message || String(error),
        fatal: false,
        ...context,
      });
    } catch {
      /* ignore */
    }
  })();
}
