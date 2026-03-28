# RelayAI

Gemini-powered emergency assistant that captures camera, microphone, and GPS data for a short window, runs multimodal crisis inference, and returns a structured action plan with threat assessment, responder routing, and contextual enrichment (reverse geocoding, nearby hospitals, weather, traffic-aware ETAs).

## Google Cloud & Firebase services used

RelayAI was developed with **[Google AI Studio](https://aistudio.google.com)** (Gemini API keys, model choice, and prompt work) and **[Google Antigravity](https://developers.googleblog.com/en/build-with-google-antigravity-our-new-agentic-development-platform/)** (agentic IDE for building and iterating on the app). The Google products wired into the codebase are:

| Area | Service | Role in RelayAI |
|------|---------|-----------------|
| **AI** | **Gemini API** (`@google/generative-ai`) | Multimodal crisis inference (JSON): Gemini **2.5 Flash** in the browser (direct mode); Gemini **1.5 Flash** in the Cloud Functions proxy |
| **Backend / data** | **Firebase** | **App** init; **Firestore** (crisis logs); **Analytics** & **Performance Monitoring**; **Cloud Functions** v2 (HTTPS Express, rate limiting, `GEMINI_API_KEY` via Secrets); **Hosting** |
| **Maps & location** | **Google Maps Platform** | **Geocoding API** (address from GPS); **Places API** (nearby hospitals); **Directions API** (traffic-aware ETA); **Maps Embed API** (dashboard map) |

**Non-Google context:** **OpenWeather** supplies current weather at the GPS coordinates (complements responder context).

### Google AI Studio & Antigravity (how they map to the stack)

- **Google AI Studio** — Source for the **Gemini API key**, playground testing of **Gemini 2.5 Flash** / **Gemini 1.5 Flash**, and structured JSON prompt design that matches `src/lib/gemini.js` and `functions/index.js`.
- **Google Antigravity** — Used to implement and refine multimodal capture, inference paths (direct vs Cloud Function), Firebase wiring, and Maps enrichment (`contextEnrichment.js`, `MapView.jsx`, Cloud Functions).

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React 19, Vite 8, Tailwind CSS 3, Framer Motion, Lucide React |
| AI | Google Generative AI (Gemini 2.5 Flash client-side / 1.5 Flash via Cloud Function) |
| Validation | Zod schema validation, DOMPurify sanitization |
| Backend | Firebase Cloud Functions v2 (Express), Firestore |
| External APIs | Google Maps (Places, Directions, Geocoding, Embed), OpenWeather |
| PWA | Service worker, Web App Manifest |
| Testing | Vitest, Playwright |

## Prerequisites

- **Node.js** 20+
- **npm** 9+
- **Firebase CLI** (`npm i -g firebase-tools`) — required for deployment and Cloud Functions
- A **Firebase project** with Firestore enabled
- A **Google AI (Gemini) API key**
- *(Optional)* Google Maps API key, OpenWeather API key

## Setup

### 1. Clone and install

```bash
git clone <repo-url> && cd RelayAI
npm install
```

### 2. Install Cloud Functions dependencies

```bash
cd functions
npm install
cd ..
```

### 3. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_FIREBASE_API_KEY` | Yes | Firebase Web App API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | Firebase auth domain (`<project>.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID` | Yes | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Yes | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Yes | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Yes | Firebase app ID |
| `VITE_FIREBASE_MEASUREMENT_ID` | No | Firebase Analytics measurement ID |
| `VITE_INFERENCE_URL` | Yes* | Cloud Function HTTPS URL for crisis inference |
| `VITE_GOOGLE_MAPS_API_KEY` | No | Google Maps key: enable **Places**, **Directions**, **Geocoding**, and **Maps Embed** for enrichment + map |
| `VITE_USE_DIRECT_GEMINI` | No | Set `true` to call Gemini directly from the browser (dev only) |
| `VITE_GEMINI_API_KEY` | No* | Gemini API key (required when `VITE_USE_DIRECT_GEMINI=true`) |
| `VITE_OPENWEATHER_API_KEY` | No | OpenWeather API key for weather context enrichment |

> \*Either `VITE_INFERENCE_URL` **or** `VITE_USE_DIRECT_GEMINI=true` + `VITE_GEMINI_API_KEY` must be set. The Cloud Function path is recommended for production; the direct browser path exposes the API key in the client bundle.

All Firebase config values can be found in the **Firebase Console → Project settings → Your apps**.

### 4. Configure Cloud Functions secret (for production inference)

The Cloud Function reads the Gemini key from Firebase Secrets Manager:

```bash
firebase functions:secrets:set GEMINI_API_KEY
```

## Development

Start the Vite dev server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`. It requires **camera**, **microphone**, and **geolocation** permissions in the browser.

### Using direct Gemini mode (no Cloud Function)

For local development without deploying functions, set these in `.env`:

```
VITE_USE_DIRECT_GEMINI=true
VITE_GEMINI_API_KEY=your-gemini-api-key
```

This enables context enrichment (Geocoding, Places, Directions, weather, ETAs) and calls the Gemini API directly from the browser.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check formatting without writing |
| `npm test` | Run unit tests (Vitest) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run deploy:gcp` | Build and deploy to Firebase Hosting + Functions |

## Deployment

Deploy to Firebase Hosting and Cloud Functions in one step:

```bash
npm run deploy:gcp
```

This runs `vite build` and then `firebase deploy --only hosting,functions`.

Make sure you have:
1. Authenticated with Firebase CLI (`firebase login`)
2. Selected your project (`firebase use <project-id>`)
3. Set the `GEMINI_API_KEY` secret (`firebase functions:secrets:set GEMINI_API_KEY`)
4. **Maps enrichment (recommended):** copy `functions/.env.example` to `functions/.env` and set `GOOGLE_MAPS_API_KEY` to the same key as `VITE_GOOGLE_MAPS_API_KEY` (Geocoding, Places, Directions enabled). The Cloud Function calls these APIs **server-side** so formatted address, nearest hospital, and ETA work in the browser; calling them only from the client often fails due to CORS / public proxies.
5. Installed function dependencies (`cd functions && npm install`)

After deployment, set `VITE_INFERENCE_URL` in `.env` to the deployed function URL and rebuild/redeploy hosting if needed.

## Project Structure

```
RelayAI/
├── e2e/                        # Playwright E2E tests
│   └── relay.spec.js
├── functions/                  # Firebase Cloud Functions
│   ├── index.js                #   Express app — Gemini proxy, rate limiting, Firestore logging
│   └── package.json
├── public/                     # Static assets
│   ├── manifest.webmanifest    #   PWA manifest
│   └── sw.js                   #   Service worker
├── src/
│   ├── App.jsx                 # Main app — state machine (onboarding → capture → analyze → result)
│   ├── main.jsx                # Entry point, service worker registration
│   ├── index.css               # Tailwind directives + custom styles
│   ├── components/
│   │   ├── Dashboard.jsx       #   Crisis results dashboard
│   │   ├── MapView.jsx         #   Google Maps embed
│   │   ├── Onboarding.jsx      #   First-visit walkthrough
│   │   ├── TransmitModal.jsx   #   Anonymized crisis data → Firestore
│   │   ├── StatusAnnouncer.jsx #   Screen-reader announcements
│   │   └── ErrorBoundary.jsx   #   React error boundary
│   ├── hooks/
│   │   └── useMediaCapture.js  #   Camera, mic, GPS capture hook
│   └── lib/
│       ├── analytics.js        #   Firebase Analytics event helpers
│       ├── contextEnrichment.js #   Geocoding, Places, Directions, weather
│       ├── fallback.js         #   Offline/failure fallback response
│       ├── firebaseClient.js   #   Firebase app init, Firestore, Analytics, Performance
│       ├── gemini.js           #   Direct Gemini client (browser path)
│       ├── sanitize.js         #   Input sanitization
│       ├── transmit.js         #   Crisis log transmission to Firestore
│       └── validator.js        #   Zod schema for crisis response parsing
├── firebase.json               # Firebase Hosting, Functions, Firestore config
├── firestore.rules             # Firestore security rules
├── vite.config.js
├── tailwind.config.js
├── eslint.config.js
├── playwright.config.js
└── .env.example
```

## How It Works

1. **Onboarding** — First-time visitors see a permissions walkthrough
2. **Capture** — User presses the RELAY button; the app captures 3 seconds of camera, microphone, and GPS data
3. **Inference** — Multimodal data is sent to Gemini (via Cloud Function or direct API) which returns structured crisis JSON: threat level, urgency, emotional state, 3-step action plan, and responder routing
4. **Dashboard** — Results are displayed with threat assessment, action steps, optional formatted address (Geocoding), map, and context cards (hospitals, weather, ETAs)
5. **Transmit** — User can send anonymized crisis data to Firestore for first-responder coordination

## Firestore Security

The `crisisLogs` collection only allows **create** operations where `source == 'relayai-web'`. All read, update, and delete operations are denied to clients. See `firestore.rules` for details.

## License

See repository for license information.
