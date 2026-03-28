import PropTypes from 'prop-types';

/**
 * Screen-reader live region for dynamic status (capturing, analyzing).
 */
export function StatusAnnouncer({ message, politeness = 'polite' }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live={politeness === 'assertive' ? 'assertive' : 'polite'}
      aria-atomic="true"
      className="sr-only"
    >
      {message}
    </div>
  );
}

StatusAnnouncer.propTypes = {
  message: PropTypes.string,
  politeness: PropTypes.oneOf(['polite', 'assertive']),
};
