import { useState, useRef, useCallback } from 'react';

export function useMediaCapture() {
  const [stream, setStream] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [location, setLocation] = useState(null);
  const videoRef = useRef(null);
  const recognitionRef = useRef(null);

  const startCapture = useCallback(async () => {
    setTranscript("");
    try {
      // 1. Get Video/Audio Stream
      const userStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" }, 
        audio: true 
      });
      setStream(userStream);
      if (videoRef.current) {
        videoRef.current.srcObject = userStream;
      }

      // 2. Start Speech Recognition
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          let currentTranscript = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          setTranscript((prev) => prev + " " + currentTranscript);
        };
        recognition.start();
        recognitionRef.current = recognition;
      }

      // 3. Get GPS Location
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          (err) => console.warn("GPS Denied", err),
          { timeout: 3000 }
        );
      }

    } catch (err) {
      console.error("Capture Error:", err);
    }
  }, []);

  const getSnapshotAndStop = useCallback(() => {
    let base64Image = null;

    if (videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement("canvas");
      // Scale down for speed (320px width)
      const scaleCanvas = 320 / videoRef.current.videoWidth;
      canvas.width = 320;
      canvas.height = videoRef.current.videoHeight * scaleCanvas;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      // High compression JPEG
      base64Image = canvas.toDataURL("image/jpeg", 0.7);
    }

    // Process transcript before stopping
    const finalTranscript = transcript.trim();

    // Stop streams
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setStream(null);

    return { base64Image, transcript: finalTranscript, location };
  }, [stream, transcript, location]);

  const cancelCapture = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setStream(null);
    setTranscript("");
    setLocation(null);
  }, [stream]);

  return {
    stream,
    videoRef,
    transcript,
    startCapture,
    getSnapshotAndStop,
    cancelCapture
  };
}
