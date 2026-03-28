import DOMPurify from 'dompurify';

const MAX_LEN = 8000;

/**
 * Plain text safe for React text nodes; strips tags and control chars.
 * @param {string | undefined | null} input
 * @returns {string}
 */
export function sanitizePlainText(input) {
  if (input == null || typeof input !== 'string') return '';
  const trimmed = input.slice(0, MAX_LEN);
  return DOMPurify.sanitize(trimmed, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
}
