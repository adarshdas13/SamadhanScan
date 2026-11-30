# SamadhanScan (समाधान स्कैन) - Voice-First Civic PWA

A mobile-first Progressive Web App designed for everyday citizens, daily commuters, and local residents across Indian cities who face literacy or typing barriers when interacting with municipal authorities.

Built with **React 19**, **TypeScript**, **Tailwind CSS**, **Leaflet Maps**, **Web Speech API & Web Audio API**, and an intelligent **Wispr Flow NLP Code-Mixed Entity Extraction Engine**.

---

## 🎙️ 5-Step Voice Workflow

1. **Instant Geolocation & Landing**:
   - Captures precise browser latitude, longitude, and reverse-geocodes neighborhood landmarks (e.g., *"Hebbal 3rd Cross, Mysuru"*).
   - Clean light-mode UI centered around a giant, pulsing *"Tap to Speak"* microphone button with sound rings.
   - Built-in audio guide button for low-literacy users.

2. **Natural Voice Input & Capture**:
   - Citizens speak naturally in their local dialect or slang without typing.
   - Real-time Web Audio API frequency visualizer and decibel meter.
   - Supports Hinglish, Kannada / Kanglish, Hindi, Tamil, Telugu, and English.

3. **Wispr Flow Transcription & NLP Entity Extraction**:
   - Transcribes code-mixed speech and vernacular keywords (`gadda`, `khadda`, `neeru`, `kachra`, `badboo`, `bijli`, `andhera`, etc.).
   - Extracts 3 vital parameters:
     - **Category**: Roads & Infrastructure, Water & Sewage, Sanitation & Solid Waste, Electricity & Streetlights.
     - **Severity Urgency**: High, Medium, Low (with commuter safety reasoning).
     - **Neighborhood Location**: Extracted from GPS coordinates and vernacular speech context.

4. **Product Feedback & Verification Card**:
   - Structured preview summary card with category icon, confidence percentage, and urgency badge.
   - Interactive mini-map showing the auto-captured GPS pin (draggable to adjust exact pothole / leak spot).
   - Raw transcription text snippet + English municipal translation.
   - **Text-to-Speech audio feedback confirming receipt**:
     > *"Maine pothole ki complaint record kar li hai. Kya mai ise municipal corporation ko forward kar dun?"*
     (With audio waveform animation and manual replay).

5. **Confirmation & Ticket Generation**:
   - User approves via voice (*"Haan bhej do"*, *"Yes"*) or a single tap on *"हाँ, निगम को भेजें"*.
   - Saves ticket locally to IndexedDB/LocalStorage with offline PWA support.
   - Unique Tracking ID generated (e.g., `#MYS-2026-RD-8842`).
   - One-tap formatted WhatsApp dispatch with full complaint context and Google Maps GPS link.

---

## 🛡️ Handling Errors, Noise, and Edge Cases

- **Ambient Street Noise**:
  - Catches low confidence scores or high ambient noise (>78 dB traffic honking/muffled audio).
  - Pauses and prompts via audio:
    > *"Shor zyada hai, kripya thoda shant jagah se ya dobara saaf bolein."*
  - Resets the recording buffer and presents an animated traffic noise meter.

- **Code-Switching & Dialects**:
  - Handles mixed linguistic inputs seamlessly (e.g., *"Illi 3rd cross road alli water pipe leak aagtiide, eradu divasadinda neeru rastege harita ide"*).

- **Ambiguous Input**:
  - When input lacks clear classification (e.g., *"Bhai yahan bohot mushkil ho raha hai sab toot phoot gaya hai"*), asks a precise voice follow-up:
    > *"Kya yeh paani ki samasya hai ya sadak ki?"*
  - Allows instant voice answer (*"Paani"* or *"Sadak"*) or single-tap visual cards before ticket creation.

---

## 🌟 Advanced Enhancements Built

1. **Real Citizen Audio Voice Note Recorder (`MediaRecorder`)**:
   - Preserves citizen's actual voice recording in an audio Blob/data URL.
   - Ward officers and citizens can listen to the raw audio recording directly from the Verification Card or Grievance Dashboard.

2. **Geo-Tagged Camera Photo Evidence with AI Damage Assessment**:
   - Citizens can snap a live photo or use 1-tap category presets.
   - Features automated GPS and timestamp watermarks with simulated AI severity inspection.

3. **PWA Offline Sync & Network Queuing Engine**:
   - Commuters losing connectivity in underpasses can record tickets completely offline.
   - Tickets are queued in an offline outbox and automatically synchronized when network connectivity is restored.

4. **Zero-Configuration Language Auto-Detection Engine**:
   - Everyday citizens never need to open a settings menu to select their language.
   - Automatically detects spoken language in real-time across native scripts (Devanagari, Kannada, Tamil, Telugu, Bengali) and code-mixed vernaculars (Hinglish, Kanglish, Tanglish, Teluglish, English).
   - Seamlessly auto-switches voice feedback and Indic native script phonemes to match the citizen's detected mother tongue.

5. **Official Citizen Grievance Slip Generator (Printable / PDF)**:
   - Formats an official municipal Sakala receipt slip with barcode, tracking ID, timestamp, and ward officer digital signature for physical presentation.

6. **Municipal SLA Countdown Timer & Resolution Escalation**:
   - Active countdown timer for resolution targets (e.g. 12-24 hours).
   - Flags SLA breaches and enables 1-tap escalation to the Ward Corporator.

---

## 🚀 Running & Building

### Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

For a production build:

```bash
npm run build
npm run preview
```

### 🐳 Docker Build & Run

The project includes a multi-stage `Dockerfile` (`node:20-alpine` builder → `nginx:alpine` server), `nginx.conf` (SPA routing + PWA cache headers), and `docker-compose.yml`.

#### Using Docker Compose (recommended)

```bash
docker compose up --build
```

The app will be available at `http://localhost:8080`.

To run in the background:

```bash
docker compose up -d --build
```

To stop:

```bash
docker compose down
```

#### Using Docker CLI directly

```bash
docker build -t samadhanscan .
docker run -d -p 8080:80 --name samadhanscan-pwa samadhanscan
```
