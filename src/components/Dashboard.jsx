import React, { useState, useRef, useEffect, memo } from 'react';
import PropTypes from 'prop-types';
import { motion, useReducedMotion } from 'framer-motion';
import { MapView } from './MapView';
import { TransmitModal } from './TransmitModal';
import { sanitizePlainText } from '../lib/sanitize';
import { transmitCrisisData } from '../lib/transmit';
import { trackEvent } from '../lib/analytics';

const crisisDataPropType = PropTypes.shape({
  threat_identified: PropTypes.string,
  emotional_state: PropTypes.string,
  urgency_level: PropTypes.string,
  action_plan: PropTypes.arrayOf(
    PropTypes.shape({
      step: PropTypes.number,
      instruction: PropTypes.string,
      reason: PropTypes.string,
    })
  ),
  nearest_responder: PropTypes.string,
  responder_packet: PropTypes.object,
});

export const Dashboard = memo(function Dashboard({ data, location, onReset }) {
  const reduceMotion = useReducedMotion();
  const firstStepRef = useRef(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState('');

  useEffect(() => {
    firstStepRef.current?.focus();
  }, []);

  if (!data) return null;

  const isPanicked = data.emotional_state === 'panicked';
  const threat = sanitizePlainText(data.threat_identified || 'UNKNOWN');
  const responder = sanitizePlainText(data.nearest_responder || 'RESCUE');

  const motionProps = reduceMotion
    ? { initial: false, animate: false }
    : {
        initial: { opacity: 0, scale: 0.95 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration: 0.3 },
      };

  const handleOpenTransmit = () => {
    setTxError('');
    setModalOpen(true);
    void trackEvent('transmit_clicked', { threat: data.threat_identified || 'unknown' });
  };

  const handleConfirmTransmit = async () => {
    setTxLoading(true);
    setTxError('');
    try {
      await transmitCrisisData({
        threat: data.threat_identified,
        urgency: data.urgency_level,
        emotional_state: data.emotional_state,
        nearest_responder: data.nearest_responder,
        responder_packet: data.responder_packet,
        location: location || null,
      });
      await trackEvent('transmit_success', {});
      setModalOpen(false);
    } catch (e) {
      setTxError(e?.message || 'Transmit failed. Check Firebase configuration.');
      await trackEvent('transmit_error', { message: e?.message });
    } finally {
      setTxLoading(false);
    }
  };

  const ctx = data.contextData;
  const hasIntegrationCards = ctx && (ctx.hospital || ctx.weather || ctx.eta);

  const summaryLines = [
    `Threat: ${threat}`,
    `Responder: ${responder}`,
    data.responder_packet
      ? `Packet: ${sanitizePlainText(JSON.stringify(data.responder_packet)).slice(0, 500)}`
      : '',
  ].filter(Boolean);

  return (
    <motion.div
      {...motionProps}
      className="bg-black min-h-screen p-6 text-white font-bold flex flex-col"
    >
      <header className="border-l-8 border-red-600 pl-4 mb-6 pt-2 pb-2">
        <h1
          ref={firstStepRef}
          tabIndex={-1}
          className={`${isPanicked ? 'text-5xl text-red-500' : 'text-4xl'} uppercase tracking-tight`}
        >
          Threat: {threat}
        </h1>
        {isPanicked && (
          <p className="text-red-600 text-xl mt-2 blink" role="alert">
            CRITICAL URGENCY
          </p>
        )}
      </header>

      {location?.lat != null && location?.lng != null && (
        <section className="mb-4" aria-label="Approximate incident location">
          <h2 className="text-xs uppercase tracking-widest text-gray-500 mb-1">Location</h2>
          {data.contextData?.geocoded?.formattedAddress && (
            <p className="text-sm text-gray-300 font-medium mb-2 max-w-xl" data-testid="geocoded-address">
              {sanitizePlainText(data.contextData.geocoded.formattedAddress)}
            </p>
          )}
          <MapView lat={location.lat} lng={location.lng} label="Incident location" />
        </section>
      )}

      {hasIntegrationCards && (
        <section className="mb-6 space-y-3" aria-label="Real-time system integration">
          {data.contextData.hospital && (
            <motion.div
              {...(reduceMotion
                ? {}
                : {
                    initial: { y: -10, opacity: 0 },
                    animate: { y: 0, opacity: 1 },
                    transition: { delay: 0.2 },
                  })}
              className="bg-blue-900/30 border-2 border-blue-700 rounded-xl p-4"
            >
              <h3 className="text-xs uppercase tracking-widest text-blue-400 mb-2 flex items-center gap-2">
                <span aria-hidden>🏥</span> Nearest Hospital
              </h3>
              <p className="text-xl font-black">{data.contextData.hospital.name}</p>
              <p className="text-sm text-gray-300 mt-1">
                {data.contextData.hospital.distance} miles • {data.contextData.hospital.address}
              </p>
            </motion.div>
          )}

          {data.contextData.weather && (
            <motion.div
              {...(reduceMotion
                ? {}
                : {
                    initial: { y: -10, opacity: 0 },
                    animate: { y: 0, opacity: 1 },
                    transition: { delay: 0.3 },
                  })}
              className={`rounded-xl p-4 border-2 ${
                data.contextData.weather.alert
                  ? 'bg-yellow-900/30 border-yellow-600'
                  : 'bg-gray-800/50 border-gray-700'
              }`}
            >
              <h3 className="text-xs uppercase tracking-widest text-gray-400 mb-2 flex items-center gap-2">
                <span aria-hidden>🌤️</span> Current Conditions
              </h3>
              <p className="text-lg font-bold capitalize">
                {data.contextData.weather.description} • {data.contextData.weather.temp}°F
              </p>
              {data.contextData.weather.alert && (
                <p className="text-sm text-yellow-300 mt-2 font-medium" role="alert">
                  ⚠️ {data.contextData.weather.alert}
                </p>
              )}
            </motion.div>
          )}

          {data.contextData.eta && (
            <motion.div
              {...(reduceMotion
                ? {}
                : {
                    initial: { y: -10, opacity: 0 },
                    animate: { y: 0, opacity: 1 },
                    transition: { delay: 0.4 },
                  })}
              className="bg-red-900/30 border-2 border-red-700 rounded-xl p-4"
            >
              <h3 className="text-xs uppercase tracking-widest text-red-400 mb-2 flex items-center gap-2">
                <span aria-hidden>🚑</span> Estimated Ambulance Arrival
              </h3>
              <p className="text-3xl font-black">{data.contextData.eta.duration}</p>
              <p className="text-sm text-gray-300 mt-1">{data.contextData.eta.distance}</p>
              {(data.contextData.eta.trafficDelay ?? 0) > 60 && (
                <p className="text-sm text-red-400 mt-2 font-medium">
                  ⚠️ Heavy traffic detected - {Math.round(data.contextData.eta.trafficDelay / 60)} min
                  delay
                </p>
              )}
            </motion.div>
          )}
        </section>
      )}

      <div className="space-y-4 flex-1" role="list">
        {data.action_plan &&
          data.action_plan.map((item, i) => (
            <motion.div
              key={i}
              {...(reduceMotion
                ? {}
                : {
                    initial: { x: -20, opacity: 0 },
                    animate: { x: 0, opacity: 1 },
                    transition: { delay: i * 0.2 },
                  })}
              className={`bg-white text-black p-6 rounded-2xl ${
                isPanicked ? 'border-4 border-red-600 shadow-2xl shadow-red-500/50' : ''
              }`}
              role="listitem"
            >
              <span className="text-red-600 text-sm font-black tracking-widest">
                STEP {item.step || i + 1}
              </span>
              <p className={`${isPanicked ? 'text-4xl' : 'text-3xl'} uppercase tracking-tighter mt-1`}>
                {sanitizePlainText(item.instruction)}
              </p>
              {!isPanicked && item.reason && (
                <p className="text-gray-600 mt-2 text-lg font-medium">
                  {sanitizePlainText(item.reason)}
                </p>
              )}
            </motion.div>
          ))}
      </div>

      <div className="mt-8 space-y-4">
        <button
          type="button"
          className="w-full bg-red-600 hover:bg-red-700 transition-colors p-8 text-2xl uppercase tracking-widest rounded-full animate-pulse shadow-[0_0_30px_rgba(220,38,38,0.6)] focus:outline-none focus-visible:ring-4 focus-visible:ring-white"
          onClick={handleOpenTransmit}
          aria-label={`Transmit data to ${responder}`}
        >
          Transmit Data to {responder}
        </button>
        <button
          type="button"
          className="w-full bg-gray-900 border border-gray-800 text-gray-400 p-4 text-sm uppercase tracking-widest rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          onClick={onReset}
          aria-label="Cancel and return to home"
        >
          Cancel / Reset
        </button>
      </div>

      <TransmitModal
        open={modalOpen}
        summaryLines={summaryLines}
        error={txError}
        loading={txLoading}
        onConfirm={handleConfirmTransmit}
        onClose={() => setModalOpen(false)}
      />
    </motion.div>
  );
});

Dashboard.propTypes = {
  data: crisisDataPropType,
  location: PropTypes.shape({
    lat: PropTypes.number,
    lng: PropTypes.number,
  }),
  onReset: PropTypes.func.isRequired,
};
