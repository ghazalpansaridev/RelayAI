const MOCK_RESPONSES = {
  fire: {
    threat_identified: 'ACTIVE STRUCTURE FIRE — SMOKE & FLAMES VISIBLE',
    urgency_level: 'critical',
    emotional_state: 'panicked',
    action_plan: [
      { step: 1, instruction: 'GET LOW — CRAWL TO EXIT', reason: 'Toxic smoke rises — breathable air is within 12 inches of the floor' },
      { step: 2, instruction: 'EVACUATE IMMEDIATELY — NO ELEVATOR', reason: 'Structural collapse risk increases every 30 seconds' },
      { step: 3, instruction: 'CLOSE DOORS BEHIND YOU', reason: 'Slows fire spread by up to 900°F and buys time for others' },
    ],
    nearest_responder: 'FIRE DEPARTMENT — ENGINE 7',
    responder_packet: {
      visual_summary: 'Active flames visible through 2nd floor windows. Heavy black smoke indicates synthetic material combustion. Approximately 3-4 occupants unaccounted for. Structure appears to be residential wood-frame construction.',
      vital_stats: 'Reporter alert and mobile. No visible burns or smoke inhalation symptoms. Pulse elevated (estimated 110+ BPM from voice stress analysis).',
    },
    contextData: {
      hospital: {
        name: 'Grady Memorial Hospital',
        address: '80 Jesse Hill Jr Dr SE, Atlanta, GA',
        distance: '1.8',
        lat: 33.7407,
        lng: -84.3827,
      },
      weather: {
        condition: 'Clear',
        description: 'clear sky',
        temp: 78,
        alert: null,
      },
      eta: {
        duration: '4 mins',
        durationValue: 240,
        distance: '1.2 mi',
        trafficDelay: 30,
      },
      geocoded: {
        formattedAddress: '100 Peachtree St NE, Atlanta, GA 30303, USA',
      },
    },
  },

  bleed: {
    threat_identified: 'SEVERE ARTERIAL BLEEDING — LEFT FOREARM LACERATION',
    urgency_level: 'critical',
    emotional_state: 'panicked',
    action_plan: [
      { step: 1, instruction: 'APPLY DIRECT PRESSURE NOW', reason: 'Arterial bleed can cause fatal blood loss in under 5 minutes' },
      { step: 2, instruction: 'ELEVATE LIMB ABOVE HEART', reason: 'Reduces arterial pressure and slows hemorrhage rate' },
      { step: 3, instruction: 'APPLY TOURNIQUET 2" ABOVE WOUND', reason: 'If direct pressure fails — mark time of application on skin' },
    ],
    nearest_responder: 'AMBULANCE — PARAMEDIC UNIT 12',
    responder_packet: {
      visual_summary: 'Deep laceration on left forearm, approximately 4 inches long. Bright red pulsatile bleeding consistent with arterial damage. Victim conscious but pale. Significant blood pooling observed on scene.',
      vital_stats: 'Victim responsive to verbal commands. Skin pallor noted. Estimated blood loss 400-600mL based on scene assessment. Tourniquet application recommended before EMS arrival.',
    },
    contextData: {
      hospital: {
        name: 'Emory University Hospital',
        address: '1364 Clifton Rd NE, Atlanta, GA',
        distance: '2.3',
        lat: 33.7948,
        lng: -84.3254,
      },
      weather: {
        condition: 'Rain',
        description: 'light rain',
        temp: 65,
        alert: 'Wet roads - increased response time',
      },
      eta: {
        duration: '6 mins',
        durationValue: 360,
        distance: '2.1 mi',
        trafficDelay: 90,
      },
    },
  },

  chemical: {
    threat_identified: 'CHEMICAL SPILL — TOXIC FUMES DETECTED',
    urgency_level: 'high',
    emotional_state: 'panicked',
    action_plan: [
      { step: 1, instruction: 'MOVE UPWIND IMMEDIATELY', reason: 'Chemical vapors travel downwind — distance is your best protection' },
      { step: 2, instruction: 'REMOVE CONTAMINATED CLOTHING', reason: 'Chemicals absorb through fabric and continue burning skin' },
      { step: 3, instruction: 'FLUSH EXPOSED SKIN — 20 MINUTES', reason: 'Continuous dilution prevents deep tissue chemical burns' },
    ],
    nearest_responder: 'HAZMAT TEAM — STATION 14',
    responder_packet: {
      visual_summary: 'Unknown chemical pooling on floor with visible vapor cloud. Pungent odor reported. Indoor environment — ventilation status unknown. No visible placards or MSDS nearby. At least 2 people in affected area.',
      vital_stats: 'Reporter experiencing mild eye irritation and nausea. Breathing rate elevated. No chemical contact with skin reported. Moved to adjacent room with window access.',
    },
    contextData: {
      hospital: {
        name: 'Piedmont Atlanta Hospital',
        address: '1968 Peachtree Rd NW, Atlanta, GA',
        distance: '3.1',
        lat: 33.8116,
        lng: -84.3658,
      },
      weather: {
        condition: 'Clouds',
        description: 'overcast clouds',
        temp: 72,
        alert: null,
      },
      eta: {
        duration: '8 mins',
        durationValue: 480,
        distance: '3.4 mi',
        trafficDelay: 120,
      },
    },
  },

  snake: {
    threat_identified: 'VENOMOUS SNAKE BITE — LOWER RIGHT LEG',
    urgency_level: 'high',
    emotional_state: 'panicked',
    action_plan: [
      { step: 1, instruction: 'STAY COMPLETELY STILL', reason: 'Movement accelerates venom absorption through lymphatic system' },
      { step: 2, instruction: 'KEEP BITE BELOW HEART LEVEL', reason: 'Gravity slows systemic venom distribution to vital organs' },
      { step: 3, instruction: 'REMOVE JEWELRY & TIGHT CLOTHING', reason: 'Severe swelling will begin within minutes — prevent tourniquet effect' },
    ],
    nearest_responder: 'HOSPITAL — ANTIVENIN UNIT',
    responder_packet: {
      visual_summary: 'Two puncture marks visible on right calf, 1.5cm apart. Moderate swelling and redness developing. Snake not captured but described as brown with diamond pattern. Bite occurred outdoors in wooded area.',
      vital_stats: 'Victim conscious and oriented. Moderate pain at bite site. No systemic symptoms yet — no nausea, difficulty breathing, or altered vision. Time of bite: approximately 3 minutes ago.',
    },
    contextData: {
      hospital: {
        name: 'Atlanta Medical Center',
        address: '303 Parkway Dr NE, Atlanta, GA',
        distance: '4.2',
        lat: 33.7627,
        lng: -84.3715,
      },
      weather: {
        condition: 'Clear',
        description: 'sunny',
        temp: 85,
        alert: null,
      },
      eta: {
        duration: '11 mins',
        durationValue: 660,
        distance: '4.5 mi',
        trafficDelay: 45,
      },
    },
  },

  earthquake: {
    threat_identified: 'EARTHQUAKE — STRUCTURAL DAMAGE & AFTERSHOCK RISK',
    urgency_level: 'critical',
    emotional_state: 'panicked',
    action_plan: [
      { step: 1, instruction: 'DROP — COVER — HOLD ON', reason: 'Aftershocks can strike within seconds — protect head and neck' },
      { step: 2, instruction: 'STAY AWAY FROM WINDOWS', reason: 'Glass shattering and wall collapse cause 80% of earthquake injuries' },
      { step: 3, instruction: 'EVACUATE WHEN SHAKING STOPS', reason: 'Check for gas leaks and structural cracks before moving through building' },
    ],
    nearest_responder: 'SEARCH & RESCUE — FEMA USAR',
    responder_packet: {
      visual_summary: 'Visible structural cracking in walls and ceiling. Debris fallen from shelving. Power flickering. Building occupancy estimated at 15-20 people. No visible injuries from initial assessment but dust obscuring visibility.',
      vital_stats: 'Reporter mobile and alert. Minor abrasion on right hand from falling debris. No signs of crush injury or entrapment. Building stability uncertain — continued evacuation recommended.',
    },
    contextData: {
      hospital: {
        name: 'Grady Memorial Hospital',
        address: '80 Jesse Hill Jr Dr SE, Atlanta, GA',
        distance: '2.0',
        lat: 33.7407,
        lng: -84.3827,
      },
      weather: {
        condition: 'Clear',
        description: 'clear sky',
        temp: 70,
        alert: null,
      },
      eta: {
        duration: '7 mins',
        durationValue: 420,
        distance: '2.3 mi',
        trafficDelay: 180,
      },
    },
  },

  accident: {
    threat_identified: 'MULTI-VEHICLE COLLISION — POSSIBLE ENTRAPMENT',
    urgency_level: 'critical',
    emotional_state: 'panicked',
    action_plan: [
      { step: 1, instruction: 'DO NOT MOVE THE INJURED', reason: 'Spinal cord injury risk — movement can cause permanent paralysis' },
      { step: 2, instruction: 'TURN OFF ALL VEHICLE ENGINES', reason: 'Fuel leak + ignition source = fire/explosion risk' },
      { step: 3, instruction: 'SET UP A SAFETY PERIMETER', reason: 'Oncoming traffic is the #1 cause of secondary crash fatalities' },
    ],
    nearest_responder: 'FIRE + AMBULANCE — JAWS OF LIFE EN ROUTE',
    responder_packet: {
      visual_summary: 'Two-vehicle T-bone collision at intersection. Driver side of sedan crushed inward. Airbags deployed in both vehicles. Fluid leaking from engine compartment of SUV. One occupant pinned by dashboard — conscious but in pain.',
      vital_stats: 'Primary victim (driver, sedan) trapped — responsive, complaining of chest and left leg pain. SUV occupants self-extricated with minor lacerations. No fire observed but fuel odor present.',
    },
    contextData: {
      hospital: {
        name: 'WellStar Atlanta Medical Center',
        address: '303 Parkway Dr NE, Atlanta, GA',
        distance: '1.5',
        lat: 33.7627,
        lng: -84.3715,
      },
      weather: {
        condition: 'Thunderstorm',
        description: 'heavy thunderstorm',
        temp: 68,
        alert: 'Severe weather - roads may be hazardous',
      },
      eta: {
        duration: '5 mins',
        durationValue: 300,
        distance: '1.6 mi',
        trafficDelay: 150,
      },
    },
  },

  flood: {
    threat_identified: 'FLASH FLOOD — RAPIDLY RISING WATER LEVELS',
    urgency_level: 'critical',
    emotional_state: 'panicked',
    action_plan: [
      { step: 1, instruction: 'MOVE TO HIGHER GROUND NOW', reason: 'Flash floods can rise 6 feet in minutes — never wait' },
      { step: 2, instruction: 'NEVER WALK THROUGH MOVING WATER', reason: '6 inches of fast water can knock you down; 2 feet will float a car' },
      { step: 3, instruction: 'AVOID BRIDGES & UNDERPASSES', reason: 'Water undermines foundations and creates deadly currents in confined spaces' },
    ],
    nearest_responder: 'SWIFT WATER RESCUE — FIRE STATION 22',
    responder_packet: {
      visual_summary: 'Water level approximately 18 inches and rising. Brown turbid water with debris including branches and garbage. Street completely submerged. Several vehicles partially flooded. Flow rate moderate to fast.',
      vital_stats: 'Reporter on elevated ground, dry and safe. Reports seeing at least 2 people stranded on vehicle roofs approximately 50 meters away. No injuries visible from distance.',
    },
    contextData: {
      hospital: {
        name: 'Emory University Hospital Midtown',
        address: '550 Peachtree St NE, Atlanta, GA',
        distance: '1.9',
        lat: 33.7701,
        lng: -84.3847,
      },
      weather: {
        condition: 'Rain',
        description: 'heavy intensity rain',
        temp: 62,
        alert: 'Severe weather - roads may be hazardous',
      },
      eta: {
        duration: '12 mins',
        durationValue: 720,
        distance: '2.0 mi',
        trafficDelay: 300,
      },
    },
  },

  default: {
    threat_identified: 'MEDICAL EMERGENCY — UNRESPONSIVE PERSON',
    urgency_level: 'critical',
    emotional_state: 'panicked',
    action_plan: [
      { step: 1, instruction: 'CHECK AIRWAY & BREATHING', reason: 'Brain damage begins within 4 minutes without oxygen' },
      { step: 2, instruction: 'START CPR — 30:2 RATIO', reason: 'Push hard, push fast — 2 inches deep at 100-120 BPM' },
      { step: 3, instruction: 'LOCATE & USE NEAREST AED', reason: 'Defibrillation within 3 minutes increases survival by 70%' },
    ],
    nearest_responder: 'AMBULANCE — PARAMEDIC UNIT 9',
    responder_packet: {
      visual_summary: 'Adult male collapsed on ground, no visible trauma. Bystanders report sudden onset — was walking normally then fell. Not moving, eyes closed. No medical alert bracelet visible.',
      vital_stats: 'Victim unresponsive to verbal and pain stimulus. No chest rise observed. Skin color becoming cyanotic. Bystander CPR not yet initiated. AED unknown if available on premises.',
    },
    contextData: {
      hospital: {
        name: 'Emory University Hospital Midtown',
        address: '550 Peachtree St NE, Atlanta, GA',
        distance: '1.1',
        lat: 33.7701,
        lng: -84.3847,
      },
      weather: {
        condition: 'Clear',
        description: 'partly cloudy',
        temp: 74,
        alert: null,
      },
      eta: {
        duration: '3 mins',
        durationValue: 180,
        distance: '0.9 mi',
        trafficDelay: 15,
      },
    },
  },
};

const KEYWORDS = {
  fire: ['fire', 'flame', 'smoke', 'burn', 'blaze', 'arson', 'fore'],
  bleed: ['bleed', 'blood', 'cut', 'stab', 'shot', 'wound', 'laceration'],
  chemical: ['chemical', 'spill', 'gas', 'leak', 'fume', 'toxic', 'hazmat'],
  snake: ['snake', 'bite', 'venom', 'serpent'],
  earthquake: ['earthquake', 'quake', 'tremor', 'shaking', 'seismic'],
  accident: ['accident', 'crash', 'collision', 'car', 'vehicle', 'wreck', 'hit'],
  flood: ['flood', 'water', 'rising', 'drown', 'submerged', 'tsunami'],
};

/**
 * Returns a rich simulated crisis response based on transcript keywords.
 * Used when VITE_SIMULATE=true to bypass all external API calls.
 * @param {string} transcript
 * @returns {object}
 */
export function getSimulatedResponse(transcript) {
  const norm = (transcript || '').toLowerCase();
  for (const [scenario, words] of Object.entries(KEYWORDS)) {
    if (words.some((w) => norm.includes(w))) {
      return structuredClone(MOCK_RESPONSES[scenario]);
    }
  }
  return structuredClone(MOCK_RESPONSES.default);
}
