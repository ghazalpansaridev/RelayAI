import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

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

export async function runCrisisInference(base64Image, transcript, location) {
  if (!genAI) {
    throw new Error("Missing VITE_GEMINI_API_KEY");
  }

  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: "application/json",
    }
  });
  
  const prompt = `EMERGENCY TRIGGERED.
Audio Transcript: "${transcript || "User is silent or hyperventilating"}"
GPS Location: ${location ? JSON.stringify(location) : "Unknown"}

Analyze the provided visual frame and transcript. Identify the threat and give 3 immediate actions.`;

  // Safely extract base64 data regardless of format
  let b64Data = base64Image;
  let mimeType = "image/jpeg";
  if (base64Image.includes(',')) {
    const parts = base64Image.split(',');
    mimeType = parts[0].match(/:(.*?);/)[1];
    b64Data = parts[1];
  }

  const imagePart = {
    inlineData: {
      data: b64Data,
      mimeType: mimeType
    }
  };
  
  try {
    const result = await model.generateContent([prompt, imagePart]);
    const responseText = result.response.text();
    return JSON.parse(responseText);
  } catch (error) {
    console.error("Gemini Inference Error:", error);
    throw error;
  }
}
