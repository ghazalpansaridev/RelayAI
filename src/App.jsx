import React, { useState, useEffect } from 'react';
import { ShieldAlert, Activity, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useMediaCapture } from './hooks/useMediaCapture';
import { runCrisisInference } from './lib/gemini';
import { getFallbackResponse } from './lib/fallback';
import { Dashboard } from './components/Dashboard';

function App() {
  const [appState, setAppState] = useState('IDLE'); // IDLE, CAPTURING, ANALYZING, RESULT
  const [resultData, setResultData] = useState(null);
  
  const { 
    videoRef, 
    startCapture, 
    getSnapshotAndStop, 
    cancelCapture 
  } = useMediaCapture();

  const handleTrigger = () => {
    setAppState('CAPTURING');
    startCapture();
  };

  useEffect(() => {
    let timer;
    if (appState === 'CAPTURING') {
      // 3 second capture window
      timer = setTimeout(async () => {
        setAppState('ANALYZING');
        const { base64Image, transcript: finalTranscript, location } = getSnapshotAndStop();
        
        try {
          // Attempt Gemini inference
          const data = await runCrisisInference(base64Image, finalTranscript, location);
          setResultData(data);
          setAppState('RESULT');
        } catch {
          console.error("Inference Failed. Using offline fallback.");
          const fallbackData = getFallbackResponse(finalTranscript);
          setResultData(fallbackData);
          setAppState('RESULT');
        }
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [appState, getSnapshotAndStop]);

  const resetApp = () => {
    cancelCapture();
    setResultData(null);
    setAppState('IDLE');
  };

  if (appState === 'RESULT') {
    return <Dashboard data={resultData} onReset={resetApp} />;
  }

  return (
    <div className="bg-black min-h-screen text-white flex flex-col justify-center items-center relative overflow-hidden">
      
      {appState === 'IDLE' && (
        <motion.button 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleTrigger}
          className="w-72 h-72 rounded-full bg-red-600 shadow-[0_0_80px_rgba(220,38,38,0.6)] border-8 border-red-500 flex flex-col items-center justify-center space-y-4"
        >
          <AlertTriangle size={64} className="text-white" />
          <span className="text-4xl font-black tracking-widest text-white">RELAY</span>
        </motion.button>
      )}

      {appState === 'CAPTURING' && (
        <div className="flex flex-col items-center space-y-8 z-10">
          <motion.div 
            animate={{ scale: [1, 1.2, 1] }} 
            transition={{ repeat: Infinity, duration: 1 }}
            className="w-48 h-48 rounded-full border-4 border-red-500 border-dashed flex items-center justify-center relative"
          >
             <div className="absolute inset-0 bg-red-500/20 rounded-full animate-ping"></div>
             <Activity size={64} className="text-red-500" />
          </motion.div>
          <p className="text-2xl font-bold tracking-widest text-red-500 animate-pulse uppercase">Capturing Threat</p>
          <p className="text-gray-400 max-w-xs text-center leading-relaxed">Ensure camera is pointed at the hazard. Speak clearly.</p>
        </div>
      )}

      {appState === 'ANALYZING' && (
        <div className="flex flex-col items-center space-y-6 z-10">
           <ShieldAlert size={80} className="text-blue-500 animate-pulse" />
           <p className="text-3xl font-black tracking-widest text-blue-500 uppercase">Analyzing</p>
           <p className="text-gray-400 text-sm tracking-widest">GEMINI 1.5 FLASH</p>
        </div>
      )}

      {/* Hidden Video element for capture */}
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        muted 
        className={`absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none ${appState !== 'CAPTURING' ? 'hidden' : ''}`}
      />
    </div>
  );
}

export default App;
