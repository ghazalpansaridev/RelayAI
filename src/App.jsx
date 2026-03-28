import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { ShieldAlert, Activity, AlertTriangle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useMediaCapture } from './hooks/useMediaCapture';
import { runCrisisInference } from './lib/gemini';
import { getFallbackResponse } from './lib/fallback';
import { parseCrisisResponse } from './lib/validator';
import { trackEvent } from './lib/analytics';
import { Onboarding } from './components/Onboarding';
import { StatusAnnouncer } from './components/StatusAnnouncer';
import { ReviewScreen } from './components/ReviewScreen';

const Dashboard = lazy(() =>
  import('./components/Dashboard').then((m) => ({ default: m.Dashboard }))
);

const ONBOARD_KEY = 'relayai_onboarded';

function App() {
  const [showOnboarding, setShowOnboarding] = useState(
    () => typeof window !== 'undefined' && !localStorage.getItem(ONBOARD_KEY)
  );
  const [appState, setAppState] = useState('IDLE');
  const [resultData, setResultData] = useState(null);
  const [locationMeta, setLocationMeta] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [capturedTranscript, setCapturedTranscript] = useState('');
  const relayButtonRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const {
    stream,
    videoRef,
    transcript,
    startCapture,
    takeSnapshot,
    getSnapshotAndStop,
    getTranscriptAndLocation,
    stopStream,
    cancelCapture,
  } = useMediaCapture();

  useEffect(() => {
    const titles = {
      IDLE: 'RelayAI — Emergency relay',
      CAPTURING: 'RelayAI — Capturing',
      REVIEW: 'RelayAI — Review evidence',
      ANALYZING: 'RelayAI — Analyzing',
      RESULT: 'RelayAI — Crisis plan',
    };
    document.title = titles[appState] || titles.IDLE;
  }, [appState]);

  const finishOnboarding = useCallback(() => {
    localStorage.setItem(ONBOARD_KEY, '1');
    setShowOnboarding(false);
    void trackEvent('onboarding_complete', {});
  }, []);

  const handleTrigger = async () => {
    await trackEvent('relay_triggered', {});
    setAppState('CAPTURING');
    startCapture();
  };

  useEffect(() => {
    let timer;
    if (appState === 'CAPTURING') {
      timer = setTimeout(() => {
        const { base64Image, transcript: finalTranscript, location } = getSnapshotAndStop();
        console.log('[RelayAI] Capture complete — transcript:', JSON.stringify(finalTranscript), '| image:', base64Image ? `${base64Image.length} chars` : 'none');
        setCapturedImage(base64Image);
        setCapturedTranscript(finalTranscript);
        setLocationMeta(location || null);
        setAppState('REVIEW');
        void trackEvent('capture_complete_review', {});
      }, 5000);
    }
    return () => clearTimeout(timer);
  }, [appState, getSnapshotAndStop]);

  const handleAnalyze = useCallback(
    async ({ images, transcript: reviewTranscript }) => {
      stopStream();
      setAppState('ANALYZING');
      void trackEvent('analyze_triggered', { imageCount: images.length });

      const { location } = getTranscriptAndLocation();
      const loc = location || locationMeta;

      console.log('[RelayAI] Analyze — transcript:', JSON.stringify(reviewTranscript), '| images:', images.length, '| location:', loc);
      try {
        const data = await runCrisisInference(images, reviewTranscript, loc);
        console.log('[RelayAI] Inference success:', data.threat_identified);
        setResultData(data);
        setAppState('RESULT');
        await trackEvent('inference_completed', { threat: data.threat_identified || 'unknown' });
      } catch (err) {
        console.error('[RelayAI] Inference FAILED — falling back. Error:', err);
        console.log('[RelayAI] Fallback transcript:', JSON.stringify(reviewTranscript));
        const fallbackData = getFallbackResponse(reviewTranscript);
        try {
          setResultData(parseCrisisResponse(fallbackData));
        } catch {
          setResultData(fallbackData);
        }
        setAppState('RESULT');
        await trackEvent('fallback_used', {});
      }
    },
    [stopStream, getTranscriptAndLocation, locationMeta]
  );

  const resetApp = useCallback(() => {
    cancelCapture();
    setResultData(null);
    setLocationMeta(null);
    setCapturedImage(null);
    setCapturedTranscript('');
    setAppState('IDLE');
    requestAnimationFrame(() => relayButtonRef.current?.focus());
  }, [cancelCapture]);

  if (showOnboarding) {
    return <Onboarding onContinue={finishOnboarding} />;
  }

  if (appState === 'REVIEW') {
    return (
      <ReviewScreen
        initialImage={capturedImage}
        initialTranscript={capturedTranscript}
        videoRef={videoRef}
        isStreamActive={!!stream}
        onStartCapture={startCapture}
        onTakeSnapshot={takeSnapshot}
        onStopStream={stopStream}
        currentTranscript={transcript}
        onAnalyze={handleAnalyze}
        onCancel={resetApp}
      />
    );
  }

  if (appState === 'RESULT') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-black text-white flex items-center justify-center">
            Loading results…
          </div>
        }
      >
        <Dashboard data={resultData} location={locationMeta} onReset={resetApp} />
      </Suspense>
    );
  }

  const statusMessage =
    appState === 'CAPTURING'
      ? 'Capturing threat. Camera and microphone active.'
      : appState === 'ANALYZING'
        ? 'Analyzing with AI. Please wait.'
        : '';

  const motionButton = reduceMotion
    ? {}
    : {
        initial: { scale: 0.8, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        whileHover: { scale: 1.05 },
        whileTap: { scale: 0.95 },
      };

  return (
    <div className="bg-black min-h-screen text-white flex flex-col relative overflow-hidden">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <StatusAnnouncer
        message={statusMessage}
        politeness={appState === 'ANALYZING' ? 'assertive' : 'polite'}
      />
      <header className="sr-only">
        <h1>RelayAI emergency assistant</h1>
      </header>
      <main
        id="main-content"
        className="flex flex-col flex-1 justify-center items-center relative min-h-screen"
        tabIndex={-1}
      >
        {appState === 'IDLE' && (
          <motion.button
            ref={relayButtonRef}
            {...motionButton}
            type="button"
            onClick={handleTrigger}
            className="w-72 h-72 rounded-full bg-red-600 shadow-[0_0_80px_rgba(220,38,38,0.6)] border-8 border-red-500 flex flex-col items-center justify-center space-y-4 focus:outline-none focus-visible:ring-4 focus-visible:ring-white"
            aria-label="Start emergency relay capture"
          >
            <AlertTriangle size={64} className="text-white" aria-hidden />
            <span className="text-4xl font-black tracking-widest text-white">RELAY</span>
          </motion.button>
        )}

        {appState === 'CAPTURING' && (
          <div className="flex flex-col items-center space-y-8 z-10" role="status" aria-live="polite">
            <motion.div
              {...(reduceMotion
                ? {}
                : {
                    animate: { scale: [1, 1.2, 1] },
                    transition: { repeat: Infinity, duration: 1 },
                  })}
              className="w-48 h-48 rounded-full border-4 border-red-500 border-dashed flex items-center justify-center relative"
            >
              <div className="absolute inset-0 bg-red-500/20 rounded-full animate-ping" aria-hidden />
              <Activity size={64} className="text-red-500" aria-hidden />
            </motion.div>
            <p className="text-2xl font-bold tracking-widest text-red-500 uppercase">Capturing Threat</p>
            <p className="text-gray-400 max-w-xs text-center leading-relaxed">
              Point camera at the hazard. Speak clearly.
            </p>
            <div className="flex items-center gap-2 text-gray-600 text-xs tracking-widest uppercase">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Auto-capturing for 5 seconds…
            </div>
          </div>
        )}

        {appState === 'ANALYZING' && (
          <div
            className="flex flex-col items-center space-y-6 z-10"
            role="status"
            aria-live="assertive"
          >
            <ShieldAlert size={80} className="text-blue-500 animate-pulse" aria-hidden />
            <p className="text-3xl font-black tracking-widest text-blue-500 uppercase">Analyzing</p>
            <p className="text-gray-400 text-sm tracking-widest">GEMINI 2.5 FLASH</p>
          </div>
        )}

        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none ${
            appState !== 'CAPTURING' ? 'hidden' : ''
          }`}
          aria-hidden
        />
      </main>
    </div>
  );
}

export default App;
