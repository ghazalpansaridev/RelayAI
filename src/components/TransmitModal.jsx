import PropTypes from 'prop-types';

/**
 * Accessible confirmation modal for transmitting crisis data (replaces alert()).
 */
export function TransmitModal({ open, summaryLines, error, loading, onConfirm, onClose }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transmit-modal-title"
    >
      <div className="bg-gray-950 border border-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
        <h2 id="transmit-modal-title" className="text-xl font-black uppercase tracking-tight mb-4">
          Confirm transmit
        </h2>
        <p className="text-gray-400 text-sm mb-4">
          The following summary will be sent to secure storage for responders (Firestore).
        </p>
        <ul className="text-sm text-gray-300 space-y-2 mb-4 font-mono break-words">
          {summaryLines.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
        {error && (
          <p className="text-red-500 text-sm mb-4" role="alert">
            {error}
          </p>
        )}
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            className="px-4 py-2 rounded-full border border-gray-700 text-gray-300 uppercase text-xs tracking-widest"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-4 py-2 rounded-full bg-red-600 text-white font-bold uppercase text-xs tracking-widest disabled:opacity-50"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Sending…' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
}

TransmitModal.propTypes = {
  open: PropTypes.bool.isRequired,
  summaryLines: PropTypes.arrayOf(PropTypes.string).isRequired,
  error: PropTypes.string,
  loading: PropTypes.bool,
  onConfirm: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};
