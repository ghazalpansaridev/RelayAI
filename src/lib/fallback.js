/** @typedef {{ visual_summary: string, vital_stats: string }} ResponderPacket */

const defaultPacket = (threat) => ({
  visual_summary: `Offline assist: ${threat}`,
  vital_stats: 'Not assessed — use 911 if life-threatening',
});

// Universal First Aid fallback when offline or API fails
export const fallbackMap = {
  fire: {
    threat_identified: 'FIRE / SMOKE DETECTED',
    emotional_state: 'panicked',
    urgency_level: 'critical',
    action_plan: [
      { step: 1, instruction: 'STAY LOW TO GROUND', reason: 'Avoid toxic smoke inhalation' },
      { step: 2, instruction: 'LEAVE BUILDING IMMEDIATELY', reason: 'Fire spreads exponentially' },
      { step: 3, instruction: 'DO NOT USE ELEVATORS', reason: 'Power failure risk' },
    ],
    nearest_responder: 'FIRE DEPARTMENT',
    responder_packet: defaultPacket('FIRE / SMOKE'),
  },
  bleed: {
    threat_identified: 'SEVERE BLEEDING',
    emotional_state: 'panicked',
    urgency_level: 'critical',
    action_plan: [
      { step: 1, instruction: 'APPLY DIRECT PRESSURE', reason: 'Stop blood loss' },
      { step: 2, instruction: 'ELEVATE WOUND ABOVE HEART', reason: 'Reduce blood flow to area' },
      { step: 3, instruction: 'TIE TOURNIQUET IF SPURTING', reason: 'Arterial bleed control' },
    ],
    nearest_responder: 'AMBULANCE',
    responder_packet: defaultPacket('SEVERE BLEEDING'),
  },
  chemical: {
    threat_identified: 'CHEMICAL HAZARD',
    emotional_state: 'panicked',
    urgency_level: 'high',
    action_plan: [
      { step: 1, instruction: 'MOVE TO FRESH AIR', reason: 'Prevent inhalation' },
      { step: 2, instruction: 'REMOVE CONTAMINATED CLOTHES', reason: 'Stop absorption' },
      { step: 3, instruction: 'FLUSH SKIN WITH WATER 15 MINS', reason: 'Dilute chemical' },
    ],
    nearest_responder: 'HAZMAT / POISON CONTROL',
    responder_packet: defaultPacket('CHEMICAL HAZARD'),
  },
  snake: {
    threat_identified: 'SNAKE BITE',
    emotional_state: 'panicked',
    urgency_level: 'high',
    action_plan: [
      { step: 1, instruction: 'STAY VERY STILL', reason: 'Slow venom spread' },
      { step: 2, instruction: 'KEEP WOUND BELOW HEART', reason: 'Delay systemic spread' },
      { step: 3, instruction: 'DO NOT SUCK VENOM', reason: 'High risk of secondary infection' },
    ],
    nearest_responder: 'HOSPITAL',
    responder_packet: defaultPacket('SNAKE BITE'),
  },
  default: {
    threat_identified: 'UNKNOWN MEDICAL EMERGENCY',
    emotional_state: 'calm',
    urgency_level: 'high',
    action_plan: [
      { step: 1, instruction: 'ENSURE SCENE SAFETY', reason: 'Prevent further injury' },
      { step: 2, instruction: 'CHECK RESPONSIVENESS & BREATHING', reason: 'Assess vitals' },
      { step: 3, instruction: 'COMPRESS CHEST HARD & FAST', reason: 'CPR if unresponsive' },
    ],
    nearest_responder: '911 / EMERGENCY SERVICES',
    responder_packet: defaultPacket('UNKNOWN EMERGENCY'),
  },
};

/**
 * Keyword-based offline crisis response when Gemini is unavailable.
 * @param {string} transcript
 */
export function getFallbackResponse(transcript) {
  const norm = transcript.toLowerCase();
  if (norm.includes('fire') || norm.includes('fore') || norm.includes('flame') || norm.includes('smoke') || norm.includes('burn') || norm.includes('blaze') || norm.includes('arson')) return fallbackMap.fire;
  if (norm.includes('bleed') || norm.includes('cut') || norm.includes('shot')) return fallbackMap.bleed;
  if (norm.includes('chemical') || norm.includes('smell') || norm.includes('gas') || norm.includes('leak'))
    return fallbackMap.chemical;
  if (norm.includes('snake') || norm.includes('bite')) return fallbackMap.snake;

  return fallbackMap.default;
}
