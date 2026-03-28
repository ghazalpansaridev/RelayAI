import { transmitCrisisToFirestore } from './firebaseClient';

/**
 * Sends validated crisis payload to backend (Firestore via client SDK).
 * @param {object} payload - Sanitized crisis data + optional location
 * @returns {Promise<{ id: string }>}
 */
export async function transmitCrisisData(payload) {
  return transmitCrisisToFirestore(payload);
}
