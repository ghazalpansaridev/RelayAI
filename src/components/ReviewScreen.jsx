import React, { useState, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Camera,
  Mic,
  MicOff,
  ImagePlus,
  Trash2,
  ChevronRight,
  RotateCcw,
  Plus,
  X,
  CheckCircle2,
} from 'lucide-react';

/**
 * Intermediate review screen between capture and analysis.
 * Lets users see what was captured and add more evidence before analyzing.
 */
export function ReviewScreen({
  initialImage,
  initialTranscript,
  videoRef,
  isStreamActive,
  onStartCapture,
  onTakeSnapshot,
  onStopStream,
  currentTranscript,
  onAnalyze,
  onCancel,
}) {
  const reduceMotion = useReducedMotion();
  const [images, setImages] = useState(() => (initialImage ? [initialImage] : []));
  const [voiceText, setVoiceText] = useState(initialTranscript || '');
  const [isRecording, setIsRecording] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const fileInputRef = useRef(null);

  const handleTakePhoto = useCallback(() => {
    if (!isStreamActive) {
      onStartCapture();
      setShowCamera(true);
      return;
    }
    const snap = onTakeSnapshot();
    if (snap) {
      setImages((prev) => [...prev, snap]);
      setShowCamera(false);
      onStopStream();
    }
  }, [isStreamActive, onStartCapture, onTakeSnapshot, onStopStream]);

  const handleCaptureFromPreview = useCallback(() => {
    const snap = onTakeSnapshot();
    if (snap) {
      setImages((prev) => [...prev, snap]);
    }
  }, [onTakeSnapshot]);

  const handleCloseCameraPreview = useCallback(() => {
    setShowCamera(false);
    onStopStream();
  }, [onStopStream]);

  const handleToggleVoice = useCallback(() => {
    if (isRecording) {
      setIsRecording(false);
      setVoiceText((prev) => {
        const updated = currentTranscript || prev;
        return updated;
      });
      return;
    }
    if (!isStreamActive) {
      onStartCapture();
    }
    setIsRecording(true);
  }, [isRecording, isStreamActive, onStartCapture, currentTranscript]);

  const handleUploadPhotos = useCallback(
    (e) => {
      const files = Array.from(e.target.files || []);
      files.forEach((file) => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setImages((prev) => [...prev, reader.result]);
          }
        };
        reader.readAsDataURL(file);
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    []
  );

  const handleRemoveImage = useCallback((idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const handleAnalyze = useCallback(() => {
    const transcript = currentTranscript || voiceText;
    onAnalyze({ images, transcript });
  }, [images, voiceText, currentTranscript, onAnalyze]);

  const motionProps = reduceMotion
    ? {}
    : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3 } };

  const totalEvidence = images.length + (voiceText || currentTranscript ? 1 : 0);

  return (
    <motion.div {...motionProps} className="bg-black min-h-screen text-white flex flex-col">
      <header className="px-5 pt-5 pb-2 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-black tracking-wide uppercase">Review Evidence</h1>
          <p className="text-gray-500 text-[10px] mt-0.5 tracking-widest uppercase">
            {totalEvidence} item{totalEvidence !== 1 ? 's' : ''} collected
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="text-gray-500 hover:text-white transition-colors p-2"
          aria-label="Cancel and go back"
        >
          <X size={24} />
        </button>
      </header>

      {showCamera && isStreamActive && (
        <div className="relative mx-5 mb-3 rounded-xl overflow-hidden border border-red-600 max-w-[280px] mx-auto">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full aspect-[4/3] object-cover"
          />
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-3">
            <button
              type="button"
              onClick={handleCaptureFromPreview}
              className="bg-white text-black rounded-full w-10 h-10 flex items-center justify-center shadow-lg active:scale-90 transition-transform"
              aria-label="Take photo"
            >
              <Camera size={18} />
            </button>
            <button
              type="button"
              onClick={handleCloseCameraPreview}
              className="bg-gray-800 text-white rounded-full w-8 h-8 flex items-center justify-center"
              aria-label="Close camera"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
        {images.length > 0 && (
          <section aria-label="Captured photos">
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-xs uppercase tracking-widest text-gray-500">Photos</h2>
              <CheckCircle2 size={14} className="text-green-500" />
              <span className="text-[10px] text-green-500 uppercase tracking-wider font-bold">{images.length} captured</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {images.map((img, i) => (
                <div key={i} className="relative group rounded-lg overflow-hidden border border-gray-800">
                  <img
                    src={img}
                    alt={`Evidence capture ${i + 1}`}
                    className="w-full aspect-square object-cover"
                  />
                  <div className="absolute top-0.5 left-0.5">
                    <CheckCircle2 size={12} className="text-green-500 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(i)}
                    className="absolute top-0.5 right-0.5 bg-black/70 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label={`Remove photo ${i + 1}`}
                  >
                    <Trash2 size={10} className="text-red-400" />
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-0.5 left-0.5 bg-red-600 text-[8px] px-1 py-px rounded font-bold uppercase">
                      Auto
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {(voiceText || currentTranscript) && (
          <section aria-label="Voice transcript">
            <div className="flex items-center gap-2 mb-1.5">
              <h2 className="text-xs uppercase tracking-widest text-gray-500">Voice</h2>
              <CheckCircle2 size={14} className="text-green-500" />
              <span className="text-[10px] text-green-500 uppercase tracking-wider font-bold">Captured</span>
            </div>
            <div className="bg-gray-900 rounded-lg px-3 py-2 border border-gray-800 flex items-start gap-2">
              <Mic size={12} className="text-gray-600 mt-0.5 shrink-0" />
              <p className="text-xs text-gray-300 leading-relaxed italic">
                &quot;{currentTranscript || voiceText}&quot;
              </p>
            </div>
          </section>
        )}

        {images.length === 0 && !voiceText && !currentTranscript && (
          <div className="flex flex-col items-center justify-center py-8 text-gray-600">
            <Plus size={36} className="mb-2" />
            <p className="text-xs">Add photos or voice to describe the emergency</p>
          </div>
        )}

        <section aria-label="Add more evidence">
          <h2 className="text-xs uppercase tracking-widest text-gray-500 mb-2">Add More</h2>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleTakePhoto}
              className="flex flex-col items-center gap-1.5 bg-gray-900 border border-gray-800 rounded-lg p-3 hover:border-red-600 transition-colors active:scale-95"
            >
              <Camera size={18} className="text-red-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {showCamera && isStreamActive ? 'Snap' : 'Camera'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleVoice}
              className={`flex flex-col items-center gap-1.5 rounded-lg p-3 border transition-colors active:scale-95 ${
                isRecording
                  ? 'bg-red-900/30 border-red-600 animate-pulse'
                  : 'bg-gray-900 border-gray-800 hover:border-blue-600'
              }`}
            >
              {isRecording ? (
                <MicOff size={18} className="text-red-400" />
              ) : (
                <Mic size={18} className="text-blue-400" />
              )}
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {isRecording ? 'Stop' : 'Speak'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-1.5 bg-gray-900 border border-gray-800 rounded-lg p-3 hover:border-green-600 transition-colors active:scale-95"
            >
              <ImagePlus size={18} className="text-green-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Upload</span>
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleUploadPhotos}
          />
        </section>
      </div>

      <div className="px-5 pb-5 pt-2.5 space-y-2 border-t border-gray-900">
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={images.length === 0 && !voiceText && !currentTranscript}
          className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-800 disabled:text-gray-600 transition-colors p-4 text-lg font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(220,38,38,0.4)] disabled:shadow-none"
          aria-label="Analyze evidence with AI"
        >
          <ChevronRight size={20} />
          Analyze with AI
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full bg-gray-900 border border-gray-800 text-gray-400 p-2.5 text-xs uppercase tracking-widest rounded-lg flex items-center justify-center gap-2"
        >
          <RotateCcw size={12} />
          Start Over
        </button>
      </div>
    </motion.div>
  );
}

ReviewScreen.propTypes = {
  initialImage: PropTypes.string,
  initialTranscript: PropTypes.string,
  videoRef: PropTypes.object.isRequired,
  isStreamActive: PropTypes.bool.isRequired,
  onStartCapture: PropTypes.func.isRequired,
  onTakeSnapshot: PropTypes.func.isRequired,
  onStopStream: PropTypes.func.isRequired,
  currentTranscript: PropTypes.string,
  onAnalyze: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};
