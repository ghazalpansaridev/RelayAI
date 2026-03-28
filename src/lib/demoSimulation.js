/**
 * Demo simulation data — used when VITE_DEMO_MODE=true to bypass
 * Web Speech API and Gemini API entirely.
 */

export const DEMO_SCENARIOS = {
  fire: {
    label: 'Building Fire',
    transcript: "There's a fire in the kitchen! Smoke is filling the room, I can see flames near the stove. It's spreading fast!",
    response: {
      threat_identified: 'FIRE / SMOKE DETECTED — KITCHEN ORIGIN',
      urgency_level: 'critical',
      emotional_state: 'panicked',
      action_plan: [
        { step: 1, instruction: 'GET OUT NOW', reason: 'Kitchen fires double in size every 60 seconds' },
        { step: 2, instruction: 'CRAWL LOW UNDER SMOKE', reason: 'Toxic fumes concentrate at ceiling level' },
        { step: 3, instruction: 'CLOSE DOORS BEHIND YOU', reason: 'Slows fire spread and limits oxygen supply' },
      ],
      nearest_responder: 'FIRE DEPARTMENT',
      responder_packet: {
        visual_summary: 'Active flames visible near kitchen stove area, heavy smoke accumulation at ceiling level, residential setting',
        vital_stats: 'Caller is mobile and conscious, no reported burns or smoke inhalation symptoms yet',
      },
      contextData: {
        hospital: { name: 'City General Hospital', distance: '2.3', address: '450 Medical Center Dr' },
        weather: { description: 'Clear skies', temp: 72 },
        eta: { duration: '6 mins', distance: '3.1 mi' },
        geocoded: { formattedAddress: '450 Medical Center Dr, Example City, ST 12345, USA' },
      },
    },
  },

  bleeding: {
    label: 'Severe Bleeding',
    transcript: "Someone's been cut really badly, there's a lot of blood on the floor. They cut their arm on broken glass. It won't stop bleeding!",
    response: {
      threat_identified: 'SEVERE LACERATION — ARTERIAL BLEEDING SUSPECTED',
      urgency_level: 'critical',
      emotional_state: 'panicked',
      action_plan: [
        { step: 1, instruction: 'PRESS HARD ON WOUND', reason: 'Direct pressure is the fastest way to slow blood loss' },
        { step: 2, instruction: 'KEEP ARM RAISED ABOVE HEART', reason: 'Gravity reduces arterial flow to the wound' },
        { step: 3, instruction: 'APPLY TOURNIQUET IF SPURTING', reason: 'Bright red pulsing blood = arterial bleed, needs tourniquet' },
      ],
      nearest_responder: 'AMBULANCE / 911',
      responder_packet: {
        visual_summary: 'Deep laceration on forearm from broken glass, significant blood pooling on floor, victim conscious',
        vital_stats: 'Victim is alert but pale, active bleeding from left forearm, estimated 300ml+ blood loss',
      },
      contextData: {
        hospital: { name: 'Memorial Trauma Center', distance: '1.8', address: '200 Trauma Way' },
        weather: { description: 'Partly cloudy', temp: 68 },
        eta: { duration: '4 mins', distance: '2.1 mi' },
        geocoded: { formattedAddress: '200 Trauma Way, Example City, ST 12345, USA' },
      },
    },
  },

  chemical: {
    label: 'Chemical Spill',
    transcript: "There's a strong chemical smell in the warehouse. Some barrels tipped over and there's liquid on the floor. My eyes are burning!",
    response: {
      threat_identified: 'CHEMICAL HAZARD — INDUSTRIAL SPILL',
      urgency_level: 'high',
      emotional_state: 'panicked',
      action_plan: [
        { step: 1, instruction: 'MOVE UPWIND IMMEDIATELY', reason: 'Chemical fumes travel downwind and concentrate in low areas' },
        { step: 2, instruction: 'FLUSH EYES WITH WATER 15 MIN', reason: 'Immediate decontamination prevents corneal damage' },
        { step: 3, instruction: 'REMOVE CONTAMINATED CLOTHING', reason: 'Chemicals absorb through fabric and continue burning skin' },
      ],
      nearest_responder: 'HAZMAT / POISON CONTROL (1-800-222-1222)',
      responder_packet: {
        visual_summary: 'Industrial warehouse, overturned chemical drums, pooling liquid on floor, no visible flames, strong vapor present',
        vital_stats: 'Caller reports eye irritation and chemical odor, ambulatory, no respiratory distress yet',
      },
      contextData: {
        hospital: { name: 'Regional Medical Center', distance: '4.1', address: '800 Hospital Blvd' },
        weather: { description: 'Wind 8mph NW', temp: 65 },
        eta: { duration: '9 mins', distance: '5.2 mi' },
        geocoded: { formattedAddress: '800 Hospital Blvd, Industrial Park, ST 12345, USA' },
      },
    },
  },

  accident: {
    label: 'Vehicle Accident',
    transcript: "There's been a car crash on the highway! One car is flipped over. I can see someone trapped inside, they're not moving!",
    response: {
      threat_identified: 'VEHICLE ACCIDENT — ROLLOVER WITH ENTRAPMENT',
      urgency_level: 'critical',
      emotional_state: 'panicked',
      action_plan: [
        { step: 1, instruction: 'DO NOT MOVE THE VICTIM', reason: 'Spinal injury likely in rollover — movement can cause paralysis' },
        { step: 2, instruction: 'TURN OFF VEHICLE IGNITION', reason: 'Reduces fire and explosion risk from fuel leak' },
        { step: 3, instruction: 'CHECK BREATHING AND PULSE', reason: 'Unconscious victim may need CPR while awaiting EMS' },
      ],
      nearest_responder: '911 — FIRE RESCUE + AMBULANCE',
      responder_packet: {
        visual_summary: 'Single vehicle rollover on highway, vehicle inverted, one occupant trapped and unresponsive, no visible fire or fuel leak',
        vital_stats: 'Victim appears unconscious, trapped by dashboard compression, bystander on scene',
      },
      contextData: {
        hospital: { name: 'Level 1 Trauma Center', distance: '5.6', address: '1200 Emergency Dr' },
        weather: { description: 'Overcast', temp: 58 },
        eta: { duration: '8 mins', distance: '6.3 mi' },
        geocoded: { formattedAddress: 'Mile 42 Highway 101, Example County, ST 12345, USA' },
      },
    },
  },

  cardiac: {
    label: 'Cardiac Arrest',
    transcript: "My dad just collapsed! He's not breathing, he's turning blue. I think he's having a heart attack!",
    response: {
      threat_identified: 'SUSPECTED CARDIAC ARREST',
      urgency_level: 'critical',
      emotional_state: 'panicked',
      action_plan: [
        { step: 1, instruction: 'START CHEST COMPRESSIONS', reason: 'Brain damage begins in 4 minutes without blood flow' },
        { step: 2, instruction: 'PUSH HARD AND FAST — CENTER OF CHEST', reason: '2 inches deep, 100-120 per minute, do not stop' },
        { step: 3, instruction: 'USE AED IF AVAILABLE', reason: 'Defibrillation within 3 min gives 70% survival rate' },
      ],
      nearest_responder: '911 — AMBULANCE',
      responder_packet: {
        visual_summary: 'Elderly male collapsed on floor, cyanotic (blue discoloration), unresponsive, no visible trauma',
        vital_stats: 'No pulse detected by bystander, not breathing, onset approximately 1-2 minutes ago',
      },
      contextData: {
        hospital: { name: 'Heart & Vascular Institute', distance: '3.2', address: '600 Cardiac Way' },
        weather: { description: 'Clear', temp: 74 },
        eta: { duration: '5 mins', distance: '3.8 mi' },
        geocoded: { formattedAddress: '600 Cardiac Way, Example City, ST 12345, USA' },
      },
    },
  },
};

export const DEMO_SCENARIO_LIST = Object.entries(DEMO_SCENARIOS).map(([key, { label }]) => ({
  key,
  label,
}));

const SIMULATED_TRANSCRIPT_WORDS_PER_CHUNK = 3;
const SIMULATED_CHUNK_INTERVAL_MS = 400;

/**
 * Simulates progressive voice transcript delivery (like real speech recognition).
 * Calls onUpdate with incrementally longer text.
 * @param {string} fullText
 * @param {(partial: string) => void} onUpdate
 * @returns {{ stop: () => void }} controller
 */
export function simulateVoiceTranscript(fullText, onUpdate) {
  const words = fullText.split(' ');
  let idx = 0;
  let stopped = false;

  const timer = setInterval(() => {
    if (stopped) return;
    idx = Math.min(idx + SIMULATED_TRANSCRIPT_WORDS_PER_CHUNK, words.length);
    const partial = words.slice(0, idx).join(' ');
    onUpdate(partial);
    if (idx >= words.length) {
      clearInterval(timer);
    }
  }, SIMULATED_CHUNK_INTERVAL_MS);

  return {
    stop: () => {
      stopped = true;
      clearInterval(timer);
    },
  };
}

export function isDemoMode() {
  return import.meta.env.VITE_DEMO_MODE === 'true';
}
