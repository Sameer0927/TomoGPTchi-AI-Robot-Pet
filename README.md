# TomoGPTchi — A Digital Companion That Grows With You

> **A living AI robot companion uniting real-time life simulation, tactile 3D vinyl-toy studio craft, evolving Personality DNA, and server-side Google Gemini intelligence.**

| Quick Access | Details |
| --- | --- |
| **Live Production App** | [https://tomogptchi-ai-robot-pet.vercel.app](https://tomogptchi-ai-robot-pet.vercel.app) |
| **Judge Demo Login** | `judge@tomogptchi.app` / `TomoJudge2026!` — 1-click **Instant Judge Demo Login** on [`/login`](https://tomogptchi-ai-robot-pet.vercel.app/login) loads pre-evolved companion **Voltling** (`SparkBot`, `Close Friend`) |
| **Demo Walkthrough Video** | [Watch Demo Walkthrough Video (DEMO.mp4)](https://drive.google.com/drive/folders/1Cj3CumtoCOoJtn1Y0ubbOxh9c7RgTYp5?usp=sharing) |
| **System Architecture & Demo Script** | [2-Minute Demo Script](DEMO_SCRIPT.md) & [Technical Architecture](#technical-architecture-api--database-reference) |

---

## Problem Statement & Solution Overview

Traditional virtual pets and general-purpose AI chatbots solve only half of digital companionship:
- **Classic virtual pets** rely on rigid state machines and canned dialogue—they cannot hold grounded conversations or remember shared moments.
- **Generic AI chatbots** lack persistent life simulation—they never experience real-time hunger, fatigue, or loneliness, nor do they visibly evolve from how you care for them.

**TomoGPTchi** bridges both worlds inside a warm, tactile studio experience:
- Every companion runs on a **server-authoritative real-time decay and progression engine** persisted in Supabase PostgreSQL (`public.pets`).
- Every care protocol, room station interaction, offline interval away from the desk, and AI conversation shapes a persistent **5-Trait Personality DNA**, **Episodic Memory Gallery**, **Relationship Progression**, **TomoGear Studio Boutique** loadout, and **3-stage visual evolution** (`Hatchling` → `SparkBot` → `MechaCore`).
- All privileged secrets (`SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY`) remain strictly server-side behind Bearer-authenticated Next.js Route Handlers.

---

## Feature & UI Showcase

### 1. Creamy Studio & 3D Vinyl-Toy Aesthetic
- **Warm Studio Canvas**: Soft cream palette (`#FAF6F0` / `#FFFDF9`) with elevated ivory bento cards, warm espresso typography (`#1E1A16`), sand borders (`#E6DDD0`), and diffused ambient shadows.
- **Sculpted 3D Robot Companion**: Custom SVG character engine (`src/components/RobotPet.tsx`) built with multi-stop matte-ceramic 3D radial gradients, curved upper-left specular gloss highlights, beveled dark glass visor reflections, and a sculpted clay/marble studio pedestal (`showPedestal`).
- **Dynamic Emotional Weather & 3 Evolution Stages**: The studio stage (`src/components/WeatherBackdrop.tsx`) shifts organically across `Sunny`, `Rainy`, `Stormy`, `Starry`, and `Calm` atmospheres driven by live stats, while the companion evolves visually from `Hatchling` (0–49 XP) to `SparkBot` (50–149 XP) to `MechaCore` (150+ XP)—starting from a 3D pearlescent Cyber-Egg hatching ritual for new pilots.

### 2. Interactive Living Room & Studio Care Dock
- **4 Clickable Room Hotspots**: Directly around the living room pedestal, pilots can trigger `Food Dispenser` (`feed`), `Charging Dock` (`charge`), `Holo-Toy` (`play`), and `Sleep Pod` (`sleep`).
- **6 Tactile Care Protocols**: The **Studio Care Dock** (`Feed`, `Charge`, `Play`, `Sleep`, `Comfort`, `Explore`) triggers celebration ring bursts and toast pulses while updating **5 real PostgreSQL telemetry stats**:
  - `Hunger` (`0–100`)
  - `Energy` (`0–100`)
  - `Mood` (`0–100`)
  - `Loneliness` (`0–100`, inverted wellness goal)
  - `Trust` (`0–100`)

### 3. TomoGear Studio Boutique
- Split **sticky 3D pedestal preview + collectible storefront** (`src/components/TomoGearShop.tsx`) featuring **13 items** across three categories:
  - **Chassis (5)**: `Glacier Cyan`, `Honey Amber`, `Mint Emerald`, `Lavender Mist`, `Coral Blossom`
  - **Visors (4)**: `Classic Pupils`, `Studio Scanner`, `Holo-Band`, `Heart Spark`
  - **Headgear (4)**: `Beacon Node`, `Kitsune Ears`, `Sunbeam Halo`, `Royal Tiara`
- Includes category filter tabs, rarity pills (`STARTER`, `RARE`, `CYBER-EPIC`), XP-gated unlock thresholds (`FREE`, `25 XP`, `50 XP`), hover-to-preview live updates on the pedestal, and companion renaming (`1–24` chars).

### 4. Gemini AI Companion & Personality DNA
- **Context-Aware Gemini Chat**: Server-side Google Gemini integration (`@google/genai`, default `gemini-3.5-flash-lite`) receives live telemetry, evolution stage, Personality DNA scores, recent memories, and offline adventures so replies reflect how the bot actually feels and what it explored—plus optional browser Web Speech **Voice** input and **TTS** toggle.
- **5-Axis Personality Radar Chart**: Custom SVG pentagon radar chart paired with animated trait meters for `Curiosity`, `Playfulness`, `Affection`, `Independence`, and `Confidence`.
- **Relationship Milestones & Time Capsule**: Computes relationship tiers (`Stranger` → `Acquaintance` → `Friend` → `Close Friend` → `Best Friend` → `Lifelong Companion`) from `trust` and `xp`, displayed in the header badge and summarized inside the **Time Capsule** card alongside up to 25 episodic memories.

### 5. Offline Autonomous Life Engine
- Computes true elapsed time (`last_updated_at` → `now`) whenever you return: `hunger` decays (`-2/min`), `energy` decays (`-1.5/min`), `mood` decays (`-1/min`), `loneliness` rises (`+1.5/min`), and `trust` adjusts smoothly.
- When away for `>= 2` minutes, TomoGPTchi logs a timestamped **Welcome Back** offline adventure report shaped by its dominant Personality DNA trait and awards bonus mood and XP.

---

## Technical Architecture, API & Database Reference

### Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 16 (App Router), React 19, TypeScript 5 |
| **Styling & Visuals** | Tailwind CSS v4, custom CSS keyframe animations, custom 3D-shaded SVGs, `lucide-react` |
| **Authentication** | Supabase Auth (Email/Password + Bearer JWT verification) |
| **Database** | Supabase PostgreSQL (`public.pets`) via server-side `supabaseAdmin` |
| **AI Intelligence** | Google Gemini API via `@google/genai` (`gemini-3.5-flash-lite`, strictly server-side) |
| **Voice (Optional)** | Browser Web Speech API (`SpeechRecognition` + `speechSynthesis`) with text fallback |

### System Architecture

```text
+-----------------------------------------------------------------------+
|  Next.js App Router Frontend (Creamy Studio UI + Auth)                |
|  - src/app/page.tsx, src/app/login/page.tsx                           |
|  - src/components/RobotPet.tsx, TomoGearShop.tsx, WeatherBackdrop.tsx |
+-----------------------------------+-----------------------------------+
                                    |  Supabase Anon Auth & Bearer JWT
                                    v
+-----------------------------------------------------------------------+
|  Next.js Server API Routes (src/app/api/**)                           |
|  - Bearer JWT verification (src/lib/authServer.ts)                    |
|  - Decay, DNA, Memory & Adventure engine (src/lib/petLogic.ts)        |
+------------------+----------------------------------+-----------------+
                   |                                  |
                   v                                  v
+-----------------------------------+  +--------------------------------+
|  Supabase Auth + PostgreSQL RLS   |  |  Google Gemini API             |
|  - public.pets (supabaseAdmin)    |  |  - GEMINI_API_KEY (server-only)|
+-----------------------------------+  +--------------------------------+
```

### API & Auth Endpoints

| Endpoint / Flow | Auth | Responsibility |
| --- | --- | --- |
| `GET /api/pet` | Bearer JWT | Loads companion, applies real elapsed-time stat decay & `>= 2m` offline adventure, persists updated state |
| `POST /api/pet/hatch` | Bearer JWT | Initializes a new `Hatchling` from the 3D Cyber-Egg with custom name (`409` if already hatched) |
| `POST /api/pet/care` | Bearer JWT | Applies `'feed' \| 'charge' \| 'play' \| 'sleep' \| 'comfort' \| 'explore'`, awards XP, evolves DNA & memories |
| `POST /api/pet/customize` | Bearer JWT | Validates and saves companion `name` (`1–24` chars) and `{ chassis, visor, accessory }` |
| `POST /api/pet/chat` | Bearer JWT | Calls Google Gemini server-side with live companion context, boosts `mood`/`trust`, records first-chat memory |
| `GET /api/leaderboard` | Public | Returns top 10 companions ordered by `mood` and `xp` (no `user_id` or emails exposed) |
| `/login` **Instant Judge Demo** | Supabase Auth | Client-side 1-click button on `/login` signs into `judge@tomogptchi.app` via `supabase.auth.signInWithPassword` |

### Database Schema (`public.pets`) & Row Level Security

| Column | Type | Purpose |
| --- | --- | --- |
| `id` | `uuid` (PK) | Companion primary key (`gen_random_uuid()`) |
| `user_id` | `uuid` | Owner Supabase Auth user ID (never returned by `/api/leaderboard`) |
| `name` | `text` | Companion designation (`1–24` chars on rename) |
| `hunger`, `energy`, `mood` | `int4` | Core wellness gauges (`0–100`) |
| `loneliness`, `trust` | `int4` | Social & bond gauges (`0–100`) |
| `xp` | `int4` | Experience points controlling evolution stages & TomoGear unlocks |
| `stage` | `text` | `'Hatchling'` \| `'SparkBot'` \| `'MechaCore'` |
| `personality` | `jsonb` | 5-trait Personality DNA (`curiosity`, `playfulness`, `affection`, `independence`, `confidence`) |
| `personality_notes` | `text` | Generated telemetry & trait summary |
| `memories` | `jsonb` | Episodic memory feed (latest 25 entries) |
| `adventures` | `jsonb` | Autonomous offline adventure reports (latest 20 entries) |
| `customization` | `jsonb` | Visual loadout `{ chassis, visor, accessory }` |
| `last_updated_at`, `created_at` | `timestamptz` | Server-authoritative decay and hatch timestamps |

**Security & RLS Guarantees:**
- Browser clients only hold the public `NEXT_PUBLIC_SUPABASE_ANON_KEY` for session sign-in and send a short-lived Bearer JWT to Next.js Route Handlers.
- All reads/writes against `public.pets` run exclusively on the server through `supabaseAdmin` after `authenticateRequest()` verifies the JWT; direct anonymous table access remains locked down by RLS.

---

## Local Setup & 60-Second Judge Testing Checklist

### Local Installation

```bash
git clone https://github.com/Sameer0927/TomoGPTchi-AI-Robot-Pet.git
cd TomoGPTchi-AI-Robot-Pet
npm install
cp .env.example .env.local
```

Populate `.env.local` using the placeholders from [`.env.example`](.env.example):

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_secret_service_role_key
GEMINI_API_KEY=your_gemini_api_key
```

Start the local development server:

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### 60-Second Judge Testing Checklist

- [ ] **0:00–0:10 — Instant Judge Login**: Open [https://tomogptchi-ai-robot-pet.vercel.app/login](https://tomogptchi-ai-robot-pet.vercel.app/login) and click **Instant Judge Demo Login** (`judge@tomogptchi.app` / `TomoJudge2026!`) to load **Voltling** (`SparkBot`, `75+ XP`).
- [ ] **0:10–0:20 — Interactive Room Hotspots & Care Dock**: Click a hotspot on the Living Room stage (`Food Dispenser`, `Charging Dock`, `Holo-Toy`, `Sleep Pod`) or any button in the **Studio Care Dock** to observe the 3D companion animation, celebration pulse, and real telemetry updates.
- [ ] **0:20–0:35 — TomoGear Studio Boutique**: Open the **Customize** tab, hover over Chassis/Visor/Headgear cards to preview live on the 3D marble pedestal, rename or equip a look, click **Equip & Save Look**, and refresh to confirm persistence.
- [ ] **0:35–0:45 — Gemini AI Companion Link**: Send a message (or test the Voice/TTS toggles) and watch the companion reply in character referencing its current stats and recent offline discoveries while boosting `mood` and `trust`.
- [ ] **0:45–0:55 — Personality DNA, Time Capsule & Leaderboard**: Check the 5-axis **DNA** radar chart, inspect **Memories** (**Time Capsule** bond tracker), **Adventures**, and **Leaderboard**.
- [ ] **0:55–1:00 — New Pilot Cyber-Egg (Optional)**: Sign out and **Sign Up** on `/login` to preview the 3D pearlescent **Cyber-Egg** hatching flow.
