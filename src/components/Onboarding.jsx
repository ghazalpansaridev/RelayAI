import PropTypes from 'prop-types';

/**
 * Brief instructions before first use.
 */
export function Onboarding({ onContinue }) {
  return (
    <main
      className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-8"
      id="main-content"
    >
      <div className="max-w-md space-y-6 text-center">
        <h1 className="text-3xl font-black uppercase tracking-tight text-red-500">RelayAI</h1>
        <p className="text-gray-300 leading-relaxed">
          In an emergency, tap <strong className="text-white">RELAY</strong>. We capture a few
          seconds of camera and voice, analyze the scene with AI, and show clear life-saving steps.
        </p>
        <ul className="text-left text-gray-400 text-sm space-y-2 list-disc list-inside">
          <li>Point the camera at the hazard</li>
          <li>Speak clearly (e.g. &quot;fire&quot;, &quot;bleeding&quot;)</li>
          <li>Allow location when prompted for routing</li>
        </ul>
        <button
          type="button"
          className="w-full bg-red-600 hover:bg-red-700 py-4 rounded-full font-black uppercase tracking-widest"
          onClick={onContinue}
        >
          Continue to Relay
        </button>
      </div>
    </main>
  );
}

Onboarding.propTypes = {
  onContinue: PropTypes.func.isRequired,
};
