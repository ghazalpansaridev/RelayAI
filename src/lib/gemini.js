import { GoogleGenerativeAI } from '@google/generative-ai';
import { parseCrisisResponse } from './validator';
import { runWithPerformanceTrace } from './firebaseClient';
import { fetchLocationContextData, getCurrentWeather } from './contextEnrichment';
import { getSimulatedResponse } from './mockResponses';

const SYSTEM_PROMPT = `You are an Emergency Response AI. You receive a multimodal feed (image frame + audio transcript) and metadata (GPS). 
Your goal is to prevent user cognitive paralysis.

CRITICAL RULE: The user's spoken audio transcript is the PRIMARY signal for threat identification. The user is telling you what is happening. If the transcript mentions fire, smoke, flames — the threat is FIRE. If it mentions bleeding, stabbing — the threat is related to that. Always trust the transcript over visual ambiguity. Only rely on the image alone if the transcript is empty or says the user is silent.

ANALYSIS STEPS:
1. IDENTIFY: What is the immediate threat based on the user's transcript first, then visual evidence? Examples: FIRE/SMOKE, SEVERE BLEEDING, SNAKE BITE, CHEMICAL SPILL, VEHICLE ACCIDENT, DROWNING, CARDIAC ARREST, ASSAULT.
2. CALIBRATE: If panic keywords or urgency is High, instructions must be < 5 words. If calm, provide brief context.
3. TRIAGE: Determine the 3 most critical physical actions to save a life.
4. ROUTE: Suggest the nearest relevant responder (Fire Station for fire, Hospital for medical, Police for assault, etc).

OUTPUT FORMAT (STRICT JSON):
{
  "threat_identified": "string (e.g. FIRE / SMOKE DETECTED, SEVERE BLEEDING, SNAKE BITE, CHEMICAL HAZARD, VEHICLE ACCIDENT)",
  "urgency_level": "low|medium|high|critical",
  "emotional_state": "panicked|calm",
  "action_plan": [
    {"step": 1, "instruction": "SHORT ACTION", "reason": "Why"},
    {"step": 2, "instruction": "SHORT ACTION", "reason": "Why"},
    {"step": 3, "instruction": "SHORT ACTION", "reason": "Why"}
  ],
  "nearest_responder": "string (e.g. FIRE DEPARTMENT, 911, HOSPITAL, POISON CONTROL)",
  "responder_packet": {
    "visual_summary": "string",
    "vital_stats": "string"
  }
}`;

const inferenceUrl = (import.meta.env.VITE_INFERENCE_URL || '').trim();
const forceDirectGemini = import.meta.env.VITE_USE_DIRECT_GEMINI === 'true';
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

/**
 * Runs crisis inference via Cloud Function (preferred) or direct Gemini (dev only).
 * @param {string | string[] | null} images - Single data URL, array of data URLs, or null
 * @param {string} transcript
 * @param {{ lat: number, lng: number } | null} location
 * @returns {Promise<object>}
 */
export async function runCrisisInference(images, transcript, location) {
  if (import.meta.env.VITE_SIMULATE === 'true') {
    return runWithPerformanceTrace('crisis_inference', async () => {
      await new Promise((r) => setTimeout(r, 1800 + Math.random() * 1200));
      console.log('[RelayAI] SIMULATION MODE — returning mock for:', transcript);
      return getSimulatedResponse(transcript);
    });
  }

  const imageArray = normalizeImages(images);
  return runWithPerformanceTrace('crisis_inference', async () => {
    if (inferenceUrl && !forceDirectGemini) {
      const res = await fetch(inferenceUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base64Image: imageArray[0] || null, images: imageArray, transcript, location }),
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Inference failed: ${res.status} ${errText}`);
      }
      const raw = await res.json();
      const validated = parseCrisisResponse(raw);
      if (raw.contextData && typeof raw.contextData === 'object') {
        validated.contextData = { ...raw.contextData };
        if (location?.lat != null && location?.lng != null && !validated.contextData.weather) {
          validated.contextData.weather = await getCurrentWeather(location.lat, location.lng);
        }
      } else if (location?.lat != null && location?.lng != null) {
        validated.contextData = await fetchLocationContextData(location.lat, location.lng);
      }
      return validated;
    }
    if (genAI) {
      return runDirectGemini(imageArray, transcript, location);
    }
    throw new Error(
      'Configure VITE_INFERENCE_URL (production) or VITE_GEMINI_API_KEY for local direct calls'
    );
  });
}

function normalizeImages(images) {
  if (!images) return [];
  if (typeof images === 'string') return images.length > 0 ? [images] : [];
  if (Array.isArray(images)) return images.filter((img) => img && img.length > 0);
  return [];
}

/**
 * @param {string[]} imageArray
 * @param {string} transcript
 * @param {{ lat: number, lng: number } | null} location
 */
async function runDirectGemini(imageArray, transcript, location) {
  if (!genAI) {
    throw new Error('Missing VITE_GEMINI_API_KEY');
  }

  let contextData = {};
  if (location?.lat != null && location?.lng != null) {
    contextData = await fetchLocationContextData(location.lat, location.lng);
  }

  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const contextInfo = [];
  if (contextData.geocoded?.formattedAddress) {
    contextInfo.push(`Approximate address (Geocoding API): ${contextData.geocoded.formattedAddress}`);
  }
  if (contextData.hospital) {
    contextInfo.push(`Nearest Hospital: ${contextData.hospital.name} (${contextData.hospital.distance} miles away at ${contextData.hospital.address})`);
  }
  if (contextData.weather) {
    contextInfo.push(`Weather: ${contextData.weather.description}, ${contextData.weather.temp}°F`);
  }
  if (contextData.eta) {
    contextInfo.push(`Ambulance ETA: ${contextData.eta.duration} (${contextData.eta.distance})`);
  }

  const imageCount = imageArray.length;
  const hasTranscript = transcript && transcript.trim().length > 0;
  const prompt = `EMERGENCY TRIGGERED.

USER SPOKEN WORDS: "${transcript || '(no speech detected)'}"
${hasTranscript ? `IMPORTANT: The user explicitly said: "${transcript}". Base your threat_identified primarily on what the user said.` : 'No speech detected — rely on visual evidence to determine the threat.'}

GPS Location: ${location ? JSON.stringify(location) : 'Unknown'}
${contextInfo.length > 0 ? `\nREAL-TIME CONTEXT:\n${contextInfo.join('\n')}` : ''}
${imageCount > 1 ? `\nUser provided ${imageCount} photos of the emergency from different angles/moments.` : ''}
Analyze the transcript and visual evidence. Identify the threat and give 3 immediate actions.`;

  /** @type {import('@google/generative-ai').Part[]} */
  const parts = [{ text: prompt }];

  for (const img of imageArray) {
    if (!img || img.length === 0) continue;
    let b64Data = img;
    let mimeType = 'image/jpeg';
    if (img.includes(',')) {
      const split = img.split(',');
      const mimeMatch = split[0].match(/:(.*?);/);
      if (mimeMatch) mimeType = mimeMatch[1];
      b64Data = split[1];
    }
    parts.push({
      inlineData: {
        data: b64Data,
        mimeType,
      },
    });
  }

  try {
    console.log('[RelayAI] Calling Gemini with', imageArray.length, 'images, transcript:', JSON.stringify(transcript));
    const result = await model.generateContent(parts);
    const responseText = result.response.text();
    console.log('[RelayAI] Gemini raw response:', responseText.substring(0, 500));
    const parsed = JSON.parse(responseText);
    const validated = parseCrisisResponse(parsed);
    validated.contextData = contextData;
    return validated;
  } catch (error) {
    console.error('[RelayAI] Gemini Inference Error:', error);
    throw error;
  }
}
