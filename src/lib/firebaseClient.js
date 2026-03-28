import { initializeApp, getApps } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getPerformance, trace } from 'firebase/performance';

let appInstance = null;
let analyticsInstance = null;
let firestoreInstance = null;
let performanceInstance = null;

function getFirebaseConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  if (!apiKey || !projectId) return null;
  return {
    apiKey,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${projectId}.appspot.com`,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  };
}

/**
 * Initializes Firebase app (singleton). Safe to call multiple times.
 */
export async function initFirebase() {
  if (typeof window === 'undefined') return null;
  const config = getFirebaseConfig();
  if (!config) return null;
  if (!getApps().length) {
    appInstance = initializeApp(config);
  } else {
    appInstance = getApps()[0];
  }

  try {
    if (await isSupported()) {
      analyticsInstance = getAnalytics(appInstance);
    }
  } catch {
    analyticsInstance = null;
  }

  try {
    performanceInstance = getPerformance(appInstance);
  } catch {
    performanceInstance = null;
  }

  firestoreInstance = getFirestore(appInstance);
  return appInstance;
}

export function getAnalyticsInstance() {
  return analyticsInstance;
}

export function getFirestoreInstance() {
  return firestoreInstance;
}

export function getPerformanceInstance() {
  return performanceInstance;
}

/**
 * Logs a crisis transmit event to Firestore (anonymized payload).
 * @param {object} payload
 */
export async function transmitCrisisToFirestore(payload) {
  if (!firestoreInstance) {
    await initFirebase();
  }
  if (!firestoreInstance) {
    throw new Error('Firebase is not configured');
  }
  const ref = await addDoc(collection(firestoreInstance, 'crisisLogs'), {
    ...payload,
    createdAt: serverTimestamp(),
    source: 'relayai-web',
  });
  return { id: ref.id };
}

/**
 * @param {string} name
 * @param {() => Promise<T>} fn
 * @returns {Promise<T>}
 * @template T
 */
export async function runWithPerformanceTrace(name, fn) {
  if (!performanceInstance) {
    await initFirebase();
  }
  if (!performanceInstance) return fn();
  const t = trace(performanceInstance, name);
  t.start();
  try {
    return await fn();
  } finally {
    t.stop();
  }
}
