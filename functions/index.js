const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret, defineString } = require('firebase-functions/params');
const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { fetchMapsContext } = require('./mapsEnrichment');

const geminiApiKey = defineSecret('GEMINI_API_KEY');
/** Same key as VITE_GOOGLE_MAPS_API_KEY — server calls Maps APIs without browser CORS issues */
const googleMapsKeyParam = defineString('GOOGLE_MAPS_API_KEY', { default: '' });

if (!admin.apps.length) {
  admin.initializeApp();
}

const SYSTEM_PROMPT = `You are an Emergency Response AI. You receive a multimodal feed (image frame + audio transcript) and metadata (GPS). 
Your goal is to prevent user cognitive paralysis.

ANALYSIS STEPS:
1. IDENTIFY: What is the immediate threat? (e.g., Species of snake, type of fire, severity of wound).
2. CALIBRATE: Analyze audio tone/transcript. If panic keywords or situation is High, instructions must be < 5 words. If "Panic" is Low, provide brief context.
3. TRIAGE: Determine the 3 most critical physical actions to save a life.
4. ROUTE: Use GPS metadata to suggest the nearest relevant facility responder (Hospital, Fire Station, etc).

OUTPUT FORMAT (STRICT JSON):
{
  "threat_identified": "string",
  "urgency_level": "low|medium|high|critical",
  "emotional_state": "panicked|calm",
  "action_plan": [
    {"step": 1, "instruction": "STRIP OF CLOTH", "reason": "Stop venom spread"},
    {"step": 2, "instruction": "KEEP HEART BELOW WOUND", "reason": "Slow circulation"},
    {"step": 3, "instruction": "CLICK 'SEND DATA'", "reason": "Alerting professionals"}
  ],
  "nearest_responder": "string (e.g. 911, POISON CONTROL, HOSPITAL)",
  "responder_packet": {
    "visual_summary": "string",
    "vital_stats": "string"
  }
}`;

/** @type {Map<string, { count: number, reset: number }>} */
const rateBucket = new Map();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 30;

function rateLimit(ip) {
  const now = Date.now();
  const entry = rateBucket.get(ip);
  if (!entry || now > entry.reset) {
    rateBucket.set(ip, { count: 1, reset: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX) return false;
  entry.count += 1;
  return true;
}

function getClientIp(req) {
  const xf = req.headers['x-forwarded-for'];
  if (typeof xf === 'string' && xf.length) return xf.split(',')[0].trim();
  return req.ip || 'unknown';
}

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: '8mb' }));

// Mounted at function root: POST https://<region>-<project>.cloudfunctions.net/inference
app.post('/', async (req, res) => {
  const ip = getClientIp(req);
  if (!rateLimit(ip)) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  const apiKey = geminiApiKey.value();
  if (!apiKey) {
    return res.status(500).json({ error: 'Server misconfiguration' });
  }

  const { base64Image, transcript, location } = req.body || {};

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const prompt = `EMERGENCY TRIGGERED.
Audio Transcript: "${transcript || 'User is silent or hyperventilating'}"
GPS Location: ${location ? JSON.stringify(location) : 'Unknown'}

Analyze the provided visual frame and transcript. Identify the threat and give 3 immediate actions.`;

  /** @type {import('@google/generative-ai').Part[]} */
  const parts = [{ text: prompt }];

  if (base64Image && typeof base64Image === 'string' && base64Image.length > 0) {
    let b64Data = base64Image;
    let mimeType = 'image/jpeg';
    if (base64Image.includes(',')) {
      const split = base64Image.split(',');
      const mimeMatch = split[0].match(/:(.*?);/);
      if (mimeMatch) mimeType = mimeMatch[1];
      b64Data = split[1];
    }
    parts.push({
      inlineData: { data: b64Data, mimeType },
    });
  }

  try {
    const result = await model.generateContent(parts);
    const responseText = result.response.text();
    const parsed = JSON.parse(responseText);

    try {
      await admin.firestore().collection('crisisLogs').add({
        type: 'inference',
        threat: parsed.threat_identified || null,
        urgency: parsed.urgency_level || null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        hasImage: Boolean(base64Image),
      });
    } catch (e) {
      console.warn('Firestore log failed', e);
    }

    const mapsKey = googleMapsKeyParam.value();
    let payload = parsed;
    if (location?.lat != null && location?.lng != null && mapsKey) {
      try {
        const contextData = await fetchMapsContext(location.lat, location.lng, mapsKey);
        payload = { ...parsed, contextData };
      } catch (enrichErr) {
        console.warn('Maps enrichment failed', enrichErr);
      }
    }

    return res.json(payload);
  } catch (err) {
    console.error('Gemini error', err);
    return res.status(502).json({ error: 'Inference failed' });
  }
});

exports.inference = onRequest(
  {
    secrets: [geminiApiKey],
    cors: true,
    memory: '512MiB',
    timeoutSeconds: 120,
  },
  app
);
