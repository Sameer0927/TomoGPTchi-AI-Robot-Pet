# TomoGPTchi — A Digital Companion That Grows With You

> **An interactive, AI-powered virtual robot pet companion built with Next.js App Router, Supabase PostgreSQL & Auth, and server-side Google Gemini intelligence.**

## Live Production Demo & Judge Quick-Start

- **Live HTTPS App:** [https://tomogptchi-ai-robot-pet.vercel.app](https://tomogptchi-ai-robot-pet.vercel.app)
- **Judge Demo Email:** `judge@tomogptchi.app`
- **Judge Demo Password:** `TomoJudge2026!`
- **1-Click Access:** Open [`https://tomogptchi-ai-robot-pet.vercel.app/login`](https://tomogptchi-ai-robot-pet.vercel.app/login) and click **Instant Judge Demo Login** to jump straight into **Voltling** (`SparkBot`, `Close Friend`).
- **Quick Evaluation Flow:**
  1. Launch the live app and test **Care Protocols** (`Feed`, `Charge`, `Play`, `Sleep`, `Comfort`, `Explore`) with live telemetry updates.
  2. Open **Customize** to swap Chassis Finish, Visor Optics, and Head Gear (`Save Look`) with persistent reload verification.
  3. Chat in **Gemini AI Companion Link** (optional Voice/TTS toggle) and see context-aware replies + `trust`/`mood` updates.
  4. Inspect **DNA**, **Memories** (**Time Capsule** summary card), **Adventures**, and **Leaderboard** — or follow the full [2-Minute Demo Script](DEMO_SCRIPT.md) and [Step-by-Step Judge Testing Guide](#step-by-step-judge-testing-guide).

---

## Problem Statement & Solution Overview

Traditional virtual pets and AI chatbots suffer from two opposite limitations:
- Classic virtual pets have fixed state machines and repetitive scripted prompts—they cannot hold natural conversations or remember personal context.
- Generic AI chatbots have zero persistent life simulation—they do not feel hunger, fatigue, loneliness, or evolve visually based on how you care for them.

**TomoGPTchi** unifies real-time persistent life simulation with stateful generative AI:
- Every companion runs on a **server-authoritative real-time decay and progression engine** persisted in PostgreSQL (`public.pets`).
- Every care action (`feed`, `charge`, `play`, `sleep`, `comfort`, `explore`), idle interval away from the app, and live AI conversation feeds into a persistent **5-trait Personality DNA**, **Episodic Memory Gallery**, **Relationship Progression**, and **Visual Evolution** (`Hatchling` → `SparkBot` → `MechaCore`).
- All secret keys (`SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY`) stay strictly server-side behind Bearer-authenticated Next.js Route Handlers.

---

## Signature Innovations

1. **5-Trait Adaptive Personality DNA**
   - Tracks `curiosity`, `playfulness`, `affection`, `independence`, and `confidence` (`0–100`).
   - Care actions shape traits organically (e.g., `explore` boosts `curiosity` & `independence`, `comfort` deepens `affection`, `play` raises `playfulness`).
   - The dominant trait dynamically shapes offline adventures and Gemini AI personality tone.

2. **Episodic Memory Gallery, Relationship Milestones & Time Capsule**
   - Automatically records milestone firsts (`First Boot / Hatch`, first care sessions, `First Neural Conversation`, evolutions, `Deep Bond Formed`, `Emergency Recovery`) capped at the latest 25 memories.
   - Computes live **Relationship Levels** (`Stranger` → `Acquaintance` → `Friend` → `Close Friend` → `Best Friend` → `Lifelong Companion`) from `trust` and `xp`, displayed in the header badge and summarized in the **Time Capsule** card inside the Memories view.

3. **Offline Autonomous Life Engine**
   - Calculates real elapsed time (`last_updated_at` → `now`) on load, decaying `hunger` (`-2/min`), `energy` (`-1.5/min`), and `mood` (`-1/min`) while increasing `loneliness` (`+1.5/min`) and applying bounded `trust` erosion under severe neglect.
   - If you return after `>= 2` minutes away, generates a timestamped **Welcome Back Offline Adventure Report** shaped by the pet's dominant trait and awards small mood/XP bonuses.

4. **Dynamic Emotional Weather & Animated Evolving SVG Robot**
   - Living Room backdrop transitions smoothly across `sunny`, `rainy`, `stormy`, `starry`, and `calm` weather states derived from live telemetry.
   - Custom animated SVG desk-bot (`src/components/RobotPet.tsx`) evolves across `Hatchling`, `SparkBot`, and `MechaCore` stages with distinct visor expressions, voice equalizer bars, and care-action animations.

5. **Visual Customization Studio**
   - Customize your companion's name (`1–24` chars), **Chassis Finish** (`cyan`, `emerald`, `amber`, `violet`, `rose`), **Visor Optics** (`standard`, `cyber-visor`, `pixel-heart`, `scanner`), and **Head Gear** (`antenna`, `halo`, `cat-ears`, `crown`) with live stage preview persisted via `POST /api/pet/customize`.

---

## Tech Stack & System Architecture

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 16 (App Router, React 19, TypeScript) |
| **Styling & UI** | Tailwind CSS v4, custom CSS keyframe animations, `lucide-react` |
| **Authentication** | Supabase Auth (Email/Password + Bearer JWT verification) |
| **Database** | Supabase PostgreSQL (`public.pets`) accessed server-side via `supabaseAdmin` |
| **AI Companion** | Google Gemini API via `@google/genai` (`gemini-3.5-flash-lite`) strictly server-side |
| **Voice (Optional)** | Browser Web Speech API (`SpeechRecognition` + `speechSynthesis`) with automatic text fallback |

### Architecture Flow

```text
Browser UI (src/app/page.tsx, src/app/login/page.tsx)
  │  Supabase Anon Client (auth session & Bearer JWT)
  ▼
Next.js Route Handlers (src/app/api/**)
  ├─ Verify Bearer JWT via src/lib/authServer.ts (supabaseAdmin.auth.getUser)
  ├─ Compute real-time decay, DNA & memories via src/lib/petLogic.ts
  ├─ Read/Write PostgreSQL via src/lib/supabaseAdmin.ts (SUPABASE_SERVICE_ROLE_KEY)
  └─ Call Google Gemini API server-side (GEMINI_API_KEY)
```

### API Endpoints

| Method & Path | Auth | Purpose |
| --- | --- | --- |
| `GET /api/pet` | Bearer JWT | Fetches pet, applies elapsed-time decay & offline adventure (`>= 2m`), persists telemetry |
| `POST /api/pet/hatch` | Bearer JWT | Creates initial `Hatchling` pet with custom name (`409` if already hatched) |
| `POST /api/pet/care` | Bearer JWT | Applies `'feed' \| 'charge' \| 'play' \| 'sleep' \| 'comfort' \| 'explore'` & evolves DNA/memories |
| `POST /api/pet/customize` | Bearer JWT | Validates & saves custom `name`, `chassis`, `visor`, and `accessory` |
| `POST /api/pet/chat` | Bearer JWT | Runs server-side Gemini chat with pet state context, boosts mood/trust, logs first-chat memory |
| `GET /api/leaderboard` | Public | Returns top 10 public pets ordered by `mood` and `xp` (no `user_id` or emails exposed) |

---

## Database Schema Overview

All companion state lives in `public.pets` in Supabase PostgreSQL:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` (PK) | Default `gen_random_uuid()` |
| `user_id` | `uuid` | Authenticated Supabase user ID (never exposed on public leaderboard) |
| `name` | `text` | Companion name (default `'Voltling'`) |
| `hunger`, `energy`, `mood` | `int4` | Core telemetry (`0–100`, default `80`) |
| `loneliness`, `trust` | `int4` | Social telemetry (`0–100`, defaults `20` and `50`) |
| `xp` | `int4` | Experience points driving stage & relationship milestones |
| `stage` | `text` | `'Hatchling'` (`0–49`), `'SparkBot'` (`50–149`), `'MechaCore'` (`150+`) |
| `personality` | `jsonb` | 5-trait Personality DNA object |
| `personality_notes` | `text` | Telemetry summary reflecting stage & dominant trait |
| `memories` | `jsonb` | Array of episodic memory entries (capped at latest 25) |
| `adventures` | `jsonb` | Array of autonomous offline adventure reports (capped at latest 20) |
| `customization` | `jsonb` | `{ chassis, visor, accessory }` visual configuration |
| `last_updated_at`, `created_at` | `timestamptz` | Server-authoritative decay & creation timestamps |

**Security & Row Level Security (RLS):**
- Browser clients use the Supabase anon key exclusively for authentication (`supabase.auth`).
- All `public.pets` reads and writes go through server-side Next.js Route Handlers using `supabaseAdmin` (`service_role`), after verifying the caller's Bearer JWT via `authenticateRequest()`.
- Direct anonymous client access to `public.pets` remains locked down, and `service_role` has table privileges granted on `public.pets`.

---

## Local Installation & Environment Variables

### 1. Clone & Install

```bash
git clone https://github.com/Sameer0927/TomoGPTchi-AI-Robot-Pet.git
cd TomoGPTchi-AI-Robot-Pet
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase and Gemini credentials:

```bash
cp .env.example .env.local
```

Variables defined in [`.env.example`](.env.example):

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_secret_service_role_key
GEMINI_API_KEY=your_gemini_api_key
```

> Never commit `.env.local`. Only `NEXT_PUBLIC_*` variables are exposed to the browser bundle.

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Public HTTPS Deployment & Judge Demo Credentials

- **Live Deployment URL:** [https://tomogptchi-ai-robot-pet.vercel.app](https://tomogptchi-ai-robot-pet.vercel.app)
- **Judge Demo Email:** `judge@tomogptchi.app`
- **Judge Demo Password:** `TomoJudge2026!`

> On `/login`, you can sign in with a single click using the **Instant Judge Demo Login** button.

---

## Step-by-Step Judge Testing Guide

1. **1-Click Demo Login**
   - Visit [https://tomogptchi-ai-robot-pet.vercel.app](https://tomogptchi-ai-robot-pet.vercel.app) (or `http://localhost:3000`) and preview the interactive stage showcase and live **Community Leaderboard Preview**.
   - Click **Launch Companion / Log In** → click **Instant Judge Demo Login**.
   - You will immediately enter the Living Room for **Voltling** (`SparkBot`, `Close Friend` relationship badge, pre-populated Personality DNA, memories, and offline adventures).

2. **Care Protocols & Real-Time Telemetry**
   - Trigger **Feed**, **Charge**, **Play**, **Sleep**, **Comfort**, or **Explore**.
   - Watch `RobotPet` animate, telemetry bars update from server responses, Personality DNA evolve in the **DNA** tab, and new first-time or milestone memories appear.

3. **Visual Customization Studio**
   - Open the **Customize** tab, rename your companion, and switch **Chassis Finish**, **Visor Optics**, and **Head Gear** to see a live preview on the stage.
   - Click **Save Look** (`POST /api/pet/customize`) and refresh the page to confirm persistence.

4. **Gemini AI Companion Chat (+ Optional Voice/TTS)**
   - Send a message in the **Gemini AI Companion Link** panel (or use the **Voice** mic / **TTS** toggle on supported browsers).
   - Notice the bot responds in character referencing its live stats, stage, and recent discoveries while boosting `trust` and `mood`.

5. **Time Capsule & Offline Progression**
   - Open the **Memories** tab to inspect the **Time Capsule** summary card (Relationship Progression bar, Dominant DNA, Total Memories, and Offline Adventures).
   - Leave the app idle for `2+` minutes and click **Sync** (or reload) to observe real-time stat decay and a new **Welcome Back Offline Adventure Report**.

6. **New User Cyber-Egg Hatching**
   - Sign out, go to `/login` → **Sign Up** to create a fresh account (or test a new account without a pet), and experience the interactive **Cyber-Egg Hatching & Naming** flow (`POST /api/pet/hatch`).
