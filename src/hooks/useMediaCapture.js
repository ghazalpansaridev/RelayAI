import { useState, useRef, useCallback } from 'react';

/**
 * Camera + speech + optional GPS capture for crisis flow.
 * Supports taking snapshots without killing the stream so users can add more evidence.
 */
export function useMediaCapture() {
  const [stream, setStream] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [location, setLocation] = useState(null);
  const videoRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');
  const locationRef = useRef(null);
  const streamRef = useRef(null);

  const getImageSettings = useCallback(() => {
    const conn =
      typeof navigator !== 'undefined' && navigator.connection
        ? navigator.connection
        : null;
    const effectiveType = conn?.effectiveType || '4g';
    const jpegQuality = effectiveType === 'slow-2g' || effectiveType === '2g' ? 0.5 : 0.7;
    const targetWidth = effectiveType === 'slow-2g' || effectiveType === '2g' ? 240 : 480;
    return { jpegQuality, targetWidth };
  }, []);

  const startCapture = useCallback(async () => {
    setTranscript('');
    transcriptRef.current = '';
    try {
      const userStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: true,
      });
      streamRef.current = userStream;
      setStream(userStream);
      if (videoRef.current) {
        videoRef.current.srcObject = userStream;
      }

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          let confirmed = '';
          let pending = '';
          for (let i = 0; i < event.results.length; i++) {
            const text = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              confirmed += text;
            } else {
              pending += text;
            }
          }
          const combined = `${confirmed} ${pending}`.trim();
          if (combined) {
            transcriptRef.current = combined;
            setTranscript(combined);
          }
        };
        recognition.onerror = (event) => {
          console.warn('[RelayAI] SpeechRecognition error:', event.error, event.message);
        };
        recognition.onend = () => {
          console.log('[RelayAI] SpeechRecognition ended. Transcript so far:', JSON.stringify(transcriptRef.current));
        };
        recognition.start();
        recognitionRef.current = recognition;
      }

      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            locationRef.current = loc;
            setLocation(loc);
          },
          (err) => console.warn('GPS Denied', err),
          { timeout: 3000 }
        );
      }
    } catch (err) {
      console.error('Capture Error:', err);
    }
  }, []);

  const takeSnapshot = useCallback(() => {
    if (!videoRef.current || videoRef.current.videoWidth === 0) return null;
    const { jpegQuality, targetWidth } = getImageSettings();
    const canvas = document.createElement('canvas');
    const scale = targetWidth / videoRef.current.videoWidth;
    canvas.width = targetWidth;
    canvas.height = videoRef.current.videoHeight * scale;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', jpegQuality);
  }, [getImageSettings]);

  const getSnapshotAndStop = useCallback(() => {
    const base64Image = takeSnapshot();
    const finalTranscript = transcriptRef.current.trim();
    const loc = locationRef.current;

    const s = streamRef.current;
    if (s) {
      s.getTracks().forEach((track) => track.stop());
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    streamRef.current = null;
    setStream(null);

    return { base64Image, transcript: finalTranscript, location: loc };
  }, [takeSnapshot]);

  const stopStream = useCallback(() => {
    const s = streamRef.current;
    if (s) {
      s.getTracks().forEach((track) => track.stop());
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    streamRef.current = null;
    setStream(null);
  }, []);

  const getTranscriptAndLocation = useCallback(() => {
    return {
      transcript: transcriptRef.current.trim(),
      location: locationRef.current,
    };
  }, []);

  const cancelCapture = useCallback(() => {
    stopStream();
    locationRef.current = null;
    transcriptRef.current = '';
    setTranscript('');
    setLocation(null);
  }, [stopStream]);

  return {
    stream,
    videoRef,
    transcript,
    location,
    startCapture,
    takeSnapshot,
    getSnapshotAndStop,
    getTranscriptAndLocation,
    stopStream,
    cancelCapture,
  };
}
