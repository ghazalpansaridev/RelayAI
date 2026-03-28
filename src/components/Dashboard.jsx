import React from 'react';
import { motion } from 'framer-motion';

export const Dashboard = ({ data, onReset }) => {
  if (!data) return null;

  const isPanicked = data.emotional_state === 'panicked';

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="bg-black min-h-screen p-6 text-white font-bold flex flex-col"
    >
      <div className="border-l-8 border-red-600 pl-4 mb-8 pt-2 pb-2">
        <h1 className={`${isPanicked ? 'text-5xl text-red-500' : 'text-4xl'} uppercase tracking-tight`}>
          Threat: {data.threat_identified || "UNKNOWN"}
        </h1>
        {isPanicked && <p className="text-red-600 text-xl mt-2 blink">CRITICAL URGENCY</p>}
      </div>
      
      <div className="space-y-4 flex-1">
        {data.action_plan && data.action_plan.map((item, i) => (
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: i * 0.2 }}
            key={i} 
            className={`bg-white text-black p-6 rounded-2xl ${isPanicked ? 'border-4 border-red-600 shadow-2xl shadow-red-500/50' : ''}`}
          >
            <span className="text-red-600 text-sm font-black tracking-widest">STEP {item.step || i+1}</span>
            <p className={`${isPanicked ? 'text-4xl' : 'text-3xl'} uppercase tracking-tighter mt-1`}>
              {item.instruction}
            </p>
            {!isPanicked && item.reason && (
              <p className="text-gray-600 mt-2 text-lg font-medium">{item.reason}</p>
            )}
          </motion.div>
        ))}
      </div>

      <div className="mt-8 space-y-4">
        <button 
          className="w-full bg-red-600 hover:bg-red-700 transition-colors p-8 text-2xl uppercase tracking-widest rounded-full animate-pulse shadow-[0_0_30px_rgba(220,38,38,0.6)]"
          onClick={() => alert(`Transmitting data: ${JSON.stringify(data.responder_packet)}`)}
        >
          Transmit Data to {data.nearest_responder || "RESCUE"}
        </button>
        <button 
          className="w-full bg-gray-900 border border-gray-800 text-gray-400 p-4 text-sm uppercase tracking-widest rounded-full"
          onClick={onReset}
        >
          Cancel / Reset
        </button>
      </div>
    </motion.div>
  );
};
