"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FormEvent,
} from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Award,
  BatteryCharging,
  Bot,
  CloudLightning,
  CloudRain,
  Compass,
  Cpu,
  Dna,
  Gamepad2,
  HeartHandshake,
  History,
  Loader2,
  LogOut,
  MessageSquare,
  Mic,
  MicOff,
  Moon,
  Palette,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  Utensils,
  Volume2,
  VolumeX,
  Wind,
  X,
} from "lucide-react";
import { RobotPet } from "@/components/RobotPet";
import { TomoGearShop } from "@/components/TomoGearShop";
import { WeatherBackdrop } from "@/components/WeatherBackdrop";
import {
  DEFAULT_CUSTOMIZATION,
  getDominantTrait,
  getEvolutionStage,
  getRelationshipLevel,
  getTopPersonalityTraits,
  normalizeAdventures,
  normalizeCustomization,
  normalizeMemories,
  normalizePersonality,
  type CareAction,
  type EmotionalWeather,
  type EvolutionStage,
  type OfflineAdventure,
  type PersonalityTrait,
  type PetCustomization,
  type PetEmotion,
  type PetRecord,
} from "@/lib/petLogic";
import { supabase } from "@/lib/supabase";

interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  stage: EvolutionStage;
  mood: number;
  xp: number;
  emotion: PetEmotion;
  weather: EmotionalWeather;
  dominantTrait: PersonalityTrait;
  created_at: string;
}

interface ChatEntry {
  id: string;
  role: "user" | "pet";
  text: string;
}

type DashboardTab =
  | "dna"
  | "memories"
  | "adventures"
  | "customize"
  | "leaderboard";

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: {
    length: number;
    [index: number]: SpeechRecognitionResultItem;
  };
}

interface SpeechRecognitionEventLike {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

const emptySubscribe = () => () => {};

function useSpeechSupport() {
  const canRecognize = useSyncExternalStore(
    emptySubscribe,
    () => {
      if (typeof window === "undefined") {
        return false;
      }
      const w = window as WindowWithSpeech;
      return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
    },
    () => false
  );

  const canSpeak = useSyncExternalStore(
    emptySubscribe,
    () => typeof window !== "undefined" && "speechSynthesis" in window,
    () => false
  );

  return { canRecognize, canSpeak };
}

const SUGGESTED_NAMES = [
  "Voltling",
  "NovaBit",
  "Kibo-7",
  "Aether",
  "Chippy",
] as const;

const CARE_ACTIONS: ReadonlyArray<{
  action: CareAction;
  label: string;
  hint: string;
  icon: typeof Utensils;
  accent: string;
  iconBg: string;
  iconColor: string;
}> = [
  {
    action: "feed",
    label: "Feed",
    hint: "+Hunger • +XP",
    icon: Utensils,
    accent:
      "hover:border-emerald-400 hover:bg-emerald-50/70 border-b-emerald-300",
    iconBg: "bg-emerald-50 border-emerald-200",
    iconColor: "text-emerald-700",
  },
  {
    action: "charge",
    label: "Charge",
    hint: "+Energy • +XP",
    icon: BatteryCharging,
    accent: "hover:border-amber-400 hover:bg-amber-50/70 border-b-amber-300",
    iconBg: "bg-amber-50 border-amber-200",
    iconColor: "text-amber-700",
  },
  {
    action: "play",
    label: "Play",
    hint: "+Mood • +XP",
    icon: Gamepad2,
    accent: "hover:border-sky-400 hover:bg-sky-50/70 border-b-sky-300",
    iconBg: "bg-sky-50 border-sky-200",
    iconColor: "text-sky-700",
  },
  {
    action: "sleep",
    label: "Sleep",
    hint: "+Energy • Rest",
    icon: Moon,
    accent: "hover:border-violet-400 hover:bg-violet-50/70 border-b-violet-300",
    iconBg: "bg-violet-50 border-violet-200",
    iconColor: "text-violet-700",
  },
  {
    action: "comfort",
    label: "Comfort",
    hint: "-Loneliness • +Trust",
    icon: HeartHandshake,
    accent: "hover:border-rose-400 hover:bg-rose-50/70 border-b-rose-300",
    iconBg: "bg-rose-50 border-rose-200",
    iconColor: "text-rose-700",
  },
  {
    action: "explore",
    label: "Explore",
    hint: "+Curiosity • +18 XP",
    icon: Compass,
    accent: "hover:border-teal-400 hover:bg-teal-50/70 border-b-teal-300",
    iconBg: "bg-teal-50 border-teal-200",
    iconColor: "text-teal-700",
  },
];

const WEATHER_META: Record<
  EmotionalWeather,
  { label: string; badgeClass: string; icon: typeof Sun }
> = {
  sunny: {
    label: "Sunny Orbit",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-900",
    icon: Sun,
  },
  rainy: {
    label: "Ion Drizzle",
    badgeClass: "border-sky-200 bg-sky-50 text-sky-900",
    icon: CloudRain,
  },
  stormy: {
    label: "Solar Storm",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-900",
    icon: CloudLightning,
  },
  starry: {
    label: "Starlit Standby",
    badgeClass: "border-violet-200 bg-violet-50 text-violet-900",
    icon: Moon,
  },
  calm: {
    label: "Calm Nebula",
    badgeClass: "border-teal-200 bg-teal-50 text-teal-900",
    icon: Wind,
  },
};

const EMOTION_LABELS: Record<PetEmotion, string> = {
  happy: "Happy & Synced",
  hungry: "Fuel Low",
  tired: "Battery Low",
  sad: "Lonely Signal",
  critical: "Critical Alert",
};

const TRAIT_META: ReadonlyArray<{
  key: PersonalityTrait;
  label: string;
  barClass: string;
}> = [
  { key: "curiosity", label: "Curiosity", barClass: "bg-teal-500" },
  { key: "playfulness", label: "Playfulness", barClass: "bg-sky-500" },
  { key: "affection", label: "Affection", barClass: "bg-rose-500" },
  { key: "independence", label: "Independence", barClass: "bg-violet-500" },
  { key: "confidence", label: "Confidence", barClass: "bg-amber-500" },
];

const ROOM_HOTSPOTS: ReadonlyArray<{
  action: CareAction;
  label: string;
  shortLabel: string;
  hint: string;
  icon: typeof Utensils;
  posClass: string;
  ringClass: string;
  dotClass: string;
}> = [
  {
    action: "feed",
    label: "Food Dispenser",
    shortLabel: "Dispenser",
    hint: "Dispense cyber-nutrients (+30 Hunger)",
    icon: Utensils,
    posClass: "top-2 left-2",
    ringClass: "border-emerald-300/80 hover:border-emerald-500 text-emerald-900",
    dotClass: "bg-emerald-500",
  },
  {
    action: "charge",
    label: "Charging Dock",
    shortLabel: "Charge Dock",
    hint: "Rapid battery recharge (+35 Energy)",
    icon: BatteryCharging,
    posClass: "top-2 right-2",
    ringClass: "border-amber-300/80 hover:border-amber-500 text-amber-900",
    dotClass: "bg-amber-500",
  },
  {
    action: "play",
    label: "Holo-Toy",
    shortLabel: "Holo-Toy",
    hint: "Launch holographic laser play (+25 Mood)",
    icon: Gamepad2,
    posClass: "bottom-2 left-2",
    ringClass: "border-sky-300/80 hover:border-sky-500 text-sky-900",
    dotClass: "bg-sky-500",
  },
  {
    action: "sleep",
    label: "Sleep Pod",
    shortLabel: "Sleep Pod",
    hint: "Deep diagnostic rest (+40 Energy)",
    icon: Moon,
    posClass: "bottom-2 right-2",
    ringClass: "border-violet-300/80 hover:border-violet-500 text-violet-900",
    dotClass: "bg-violet-500",
  },
];

const CELEBRATION_SPARKS: ReadonlyArray<{
  tx: string;
  ty: string;
  delay: string;
}> = [
  { tx: "0px", ty: "-86px", delay: "0s" },
  { tx: "62px", ty: "-62px", delay: "0.04s" },
  { tx: "88px", ty: "0px", delay: "0.08s" },
  { tx: "62px", ty: "62px", delay: "0.03s" },
  { tx: "0px", ty: "86px", delay: "0.06s" },
  { tx: "-62px", ty: "62px", delay: "0.02s" },
  { tx: "-88px", ty: "0px", delay: "0.07s" },
  { tx: "-62px", ty: "-62px", delay: "0.05s" },
];

type CelebrationTone = "care" | "look" | "levelup";

function PersonalityRadarChart({
  dna,
  dominantTrait,
}: {
  dna: Record<PersonalityTrait, number>;
  dominantTrait: PersonalityTrait;
}) {
  const cx = 120;
  const cy = 120;
  const maxRadius = 66;
  const ringLevels = [25, 50, 75, 100] as const;

  const getPoint = (index: number, pct: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / TRAIT_META.length;
    const r = (Math.min(100, Math.max(0, pct)) / 100) * maxRadius;
    return {
      x: Number((cx + r * Math.cos(angle)).toFixed(1)),
      y: Number((cy + r * Math.sin(angle)).toFixed(1)),
    };
  };

  const dataPoints = TRAIT_META.map((trait, index) => {
    const pt = getPoint(index, dna[trait.key]);
    const labelPt = getPoint(index, 128);
    return { trait, score: dna[trait.key], pt, labelPt };
  });

  const dataPolygonPoints = dataPoints
    .map((item) => `${item.pt.x},${item.pt.y}`)
    .join(" ");

  return (
    <div className="flex flex-col items-center rounded-2xl border border-[#E6DDD0] bg-[#FBF8F3] p-3">
      <svg
        viewBox="0 0 240 240"
        className="h-52 w-52 overflow-visible sm:h-56 sm:w-56"
        role="img"
        aria-label={`Personality DNA radar chart: ${TRAIT_META.map((t) => `${t.label} ${dna[t.key]}`).join(", ")}`}
      >
        <defs>
          <radialGradient id="dnaRadarFill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0D9488" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.22" />
          </radialGradient>
        </defs>

        {/* Concentric pentagon rings */}
        {ringLevels.map((lvl) => {
          const ringPts = TRAIT_META.map((_, idx) => {
            const p = getPoint(idx, lvl);
            return `${p.x},${p.y}`;
          }).join(" ");
          return (
            <polygon
              key={lvl}
              points={ringPts}
              fill="none"
              stroke="#D8CEC0"
              strokeWidth={lvl === 100 ? "1.4" : "0.9"}
              strokeDasharray={lvl === 100 ? undefined : "3 3"}
            />
          );
        })}

        {/* Radial spokes */}
        {TRAIT_META.map((trait, idx) => {
          const outer = getPoint(idx, 100);
          return (
            <line
              key={trait.key}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="#D8CEC0"
              strokeWidth="0.9"
            />
          );
        })}

        {/* Data polygon */}
        <polygon
          points={dataPolygonPoints}
          fill="url(#dnaRadarFill)"
          stroke="#0D9488"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Vertex nodes & labels */}
        {dataPoints.map(({ trait, score, pt, labelPt }) => {
          const isDom = dominantTrait === trait.key;
          return (
            <g key={trait.key}>
              {isDom && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="7"
                  fill="#0D9488"
                  opacity="0.22"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isDom ? "4.2" : "3.2"}
                fill={isDom ? "#0F766E" : "#14B8A6"}
                stroke="#FFFDF9"
                strokeWidth="1.4"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isDom ? "#0F766E" : "#1E1A16"}
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight={isDom ? "700" : "600"}
              >
                {trait.label.slice(0, 5).toUpperCase()} {score}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "Just now";
  }
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getBarColor(value: number, invert = false): string {
  const score = invert ? 100 - value : value;
  if (score >= 65) {
    return "bg-gradient-to-r from-teal-500 to-emerald-500";
  }
  if (score >= 40) {
    return "bg-gradient-to-r from-amber-500 to-orange-400";
  }
  return "bg-gradient-to-r from-rose-500 to-orange-500";
}

function getXpProgress(xp: number): {
  stage: EvolutionStage;
  nextStage: EvolutionStage | null;
  percent: number;
  remaining: number;
} {
  const safeXp = Math.max(0, Math.round(xp));
  const stage = getEvolutionStage(safeXp);
  if (stage === "Hatchling") {
    return {
      stage,
      nextStage: "SparkBot",
      percent: Math.min(100, Math.round((safeXp / 50) * 100)),
      remaining: Math.max(0, 50 - safeXp),
    };
  }
  if (stage === "SparkBot") {
    return {
      stage,
      nextStage: "MechaCore",
      percent: Math.min(100, Math.round(((safeXp - 50) / 100) * 100)),
      remaining: Math.max(0, 150 - safeXp),
    };
  }
  return {
    stage,
    nextStage: null,
    percent: 100,
    remaining: 0,
  };
}

export default function HomePage() {
  const { canRecognize, canSpeak } = useSpeechSupport();

  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [pet, setPet] = useState<PetRecord | null>(null);
  const [emotion, setEmotion] = useState<PetEmotion>("happy");
  const [weather, setWeather] = useState<EmotionalWeather>("calm");
  const [needsHatch, setNeedsHatch] = useState(false);
  const [petLoading, setPetLoading] = useState(false);
  const [petError, setPetError] = useState<string | null>(null);

  const [offlineReport, setOfflineReport] = useState<OfflineAdventure | null>(
    null
  );

  // Hatching state
  const [hatchName, setHatchName] = useState("Voltling");
  const [hatching, setHatching] = useState(false);
  const [hatchError, setHatchError] = useState<string | null>(null);

  // Care actions & celebration state
  const [carePending, setCarePending] = useState<CareAction | null>(null);
  const [activeAction, setActiveAction] = useState<CareAction | null>(null);
  const [celebration, setCelebration] = useState<{
    id: number;
    tone: CelebrationTone;
    label: string;
  } | null>(null);
  const actionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const celebrationSeqRef = useRef(0);
  const celebrationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  // Chat & speech state
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatEntry[]>([]);
  const [chatSending, setChatSending] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const msgCounterRef = useRef(0);
  const talkingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Tabs & Leaderboard
  const [activeTab, setActiveTab] = useState<DashboardTab>("dna");
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [previewStage, setPreviewStage] = useState<EvolutionStage>("SparkBot");

  // Customization draft state
  const [draftName, setDraftName] = useState("");
  const [draftCustomization, setDraftCustomization] = useState<PetCustomization>(
    DEFAULT_CUSTOMIZATION
  );
  const [hoverCustomization, setHoverCustomization] =
    useState<PetCustomization | null>(null);
  const [savingCustom, setSavingCustom] = useState(false);
  const [customNotice, setCustomNotice] = useState<string | null>(null);
  const [customError, setCustomError] = useState<string | null>(null);

  const nextMsgId = () => {
    msgCounterRef.current += 1;
    return `msg_${msgCounterRef.current}`;
  };

  const fetchLeaderboard = useCallback(async () => {
    setLeaderboardLoading(true);
    try {
      const res = await fetch("/api/leaderboard", { cache: "no-store" });
      if (!res.ok) {
        return;
      }
      const data = (await res.json()) as { leaderboard?: LeaderboardEntry[] };
      if (Array.isArray(data.leaderboard)) {
        setLeaderboard(data.leaderboard);
      }
    } catch {
      // Non-blocking public preview
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  const loadPet = useCallback(async (accessToken: string) => {
    setPetLoading(true);
    setPetError(null);
    try {
      const res = await fetch("/api/pet", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      });

      if (res.status === 404) {
        setPet(null);
        setNeedsHatch(true);
        setOfflineReport(null);
        return;
      }

      const data = (await res.json()) as {
        pet?: PetRecord;
        emotion?: PetEmotion;
        weather?: EmotionalWeather;
        offlineReport?: OfflineAdventure | null;
        error?: string;
      };

      if (!res.ok || !data.pet) {
        setPetError(data.error ?? "Failed to sync companion telemetry.");
        return;
      }

      const loadedPet = data.pet;
      setNeedsHatch(false);
      setPet(loadedPet);
      setDraftName(loadedPet.name);
      setDraftCustomization(normalizeCustomization(loadedPet.customization));
      setEmotion(data.emotion ?? "happy");
      setWeather(data.weather ?? "calm");
      if (data.offlineReport) {
        setOfflineReport(data.offlineReport);
      }
      setChatMessages((prev) =>
        prev.length > 0
          ? prev
          : [
              {
                id: nextMsgId(),
                role: "pet",
                text: `*boot chime!* ${loadedPet.name} is online in ${loadedPet.stage} mode. How are we exploring today, pilot?`,
              },
            ]
      );
    } catch {
      setPetError("Unable to reach companion telemetry endpoint.");
    } finally {
      setPetLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function initialize() {
      const { data } = await supabase.auth.getSession();
      if (!mounted) {
        return;
      }
      const currentSession = data.session ?? null;
      setSession(currentSession);
      setAuthReady(true);

      await fetchLeaderboard();
      if (currentSession?.access_token && mounted) {
        await loadPet(currentSession.access_token);
      }
    }

    initialize();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, nextSession) => {
        if (!mounted) {
          return;
        }
        setSession(nextSession);
        setAuthReady(true);
        if (nextSession?.access_token) {
          await loadPet(nextSession.access_token);
        } else {
          setPet(null);
          setNeedsHatch(false);
          setOfflineReport(null);
          setChatMessages([]);
        }
      }
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
      if (actionTimerRef.current) {
        clearTimeout(actionTimerRef.current);
      }
      if (celebrationTimerRef.current) {
        clearTimeout(celebrationTimerRef.current);
      }
      if (talkingTimerRef.current) {
        clearTimeout(talkingTimerRef.current);
      }
      recognitionRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [fetchLeaderboard, loadPet]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  async function getFreshAccessToken(): Promise<string | null> {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? session?.access_token ?? null;
  }

  async function handleSignOut() {
    recognitionRef.current?.stop();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    await supabase.auth.signOut();
  }

  async function handleHatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHatchError(null);
    const trimmed = hatchName.trim();
    if (!trimmed) {
      setHatchError("Enter a designation name for your robot pet.");
      return;
    }

    const token = await getFreshAccessToken();
    if (!token) {
      setHatchError("Session expired. Please log in again.");
      return;
    }

    setHatching(true);
    try {
      const res = await fetch("/api/pet/hatch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: trimmed }),
      });

      const data = (await res.json()) as {
        pet?: PetRecord;
        emotion?: PetEmotion;
        weather?: EmotionalWeather;
        error?: string;
      };

      if (!res.ok || !data.pet) {
        setHatchError(data.error ?? "Failed to hatch companion.");
        return;
      }

      setPet(data.pet);
      setDraftName(data.pet.name);
      setDraftCustomization(normalizeCustomization(data.pet.customization));
      setEmotion(data.emotion ?? "happy");
      setWeather(data.weather ?? "calm");
      setNeedsHatch(false);
      setChatMessages([
        {
          id: nextMsgId(),
          role: "pet",
          text: `*optical sensors online!* Hello, pilot! I am ${data.pet.name}, freshly booted and ready to grow with you.`,
        },
      ]);
      await fetchLeaderboard();
    } catch {
      setHatchError("Hatching signal failed. Please try again.");
    } finally {
      setHatching(false);
    }
  }

  function triggerCelebration(tone: CelebrationTone, label: string) {
    celebrationSeqRef.current += 1;
    const id = celebrationSeqRef.current;
    setCelebration({ id, tone, label });
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
    }
    celebrationTimerRef.current = setTimeout(() => {
      setCelebration((prev) => (prev?.id === id ? null : prev));
    }, 1100);
  }

  async function handleCareAction(action: CareAction) {
    if (carePending) {
      return;
    }
    const token = await getFreshAccessToken();
    if (!token) {
      setPetError("Session expired. Please log in again.");
      return;
    }

    setCarePending(action);
    setPetError(null);
    try {
      const res = await fetch("/api/pet/care", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action }),
      });

      const data = (await res.json()) as {
        pet?: PetRecord;
        emotion?: PetEmotion;
        weather?: EmotionalWeather;
        error?: string;
      };

      if (!res.ok || !data.pet) {
        setPetError(data.error ?? "Care command failed.");
        return;
      }

      const prevStage = pet ? getEvolutionStage(pet.xp) : null;
      const prevRelLevel = pet
        ? getRelationshipLevel(pet.trust, pet.xp).level
        : null;
      const nextStage = getEvolutionStage(data.pet.xp);
      const nextRelLevel = getRelationshipLevel(
        data.pet.trust,
        data.pet.xp
      ).level;

      setPet(data.pet);
      setDraftName(data.pet.name);
      setDraftCustomization(normalizeCustomization(data.pet.customization));
      setEmotion(data.emotion ?? "happy");
      setWeather(data.weather ?? "calm");
      setActiveAction(action);

      if (
        (prevStage && nextStage !== prevStage) ||
        (prevRelLevel && nextRelLevel !== prevRelLevel)
      ) {
        triggerCelebration("levelup", "LEVEL UP!");
      } else {
        triggerCelebration("care", "+XP SYNCED!");
      }

      if (actionTimerRef.current) {
        clearTimeout(actionTimerRef.current);
      }
      actionTimerRef.current = setTimeout(() => {
        setActiveAction(null);
      }, 2200);
    } catch {
      setPetError("Care transmission interrupted.");
    } finally {
      setCarePending(null);
    }
  }

  async function handleSaveCustomization(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pet || savingCustom) {
      return;
    }

    setCustomError(null);
    setCustomNotice(null);

    const trimmedName = draftName.trim();
    if (trimmedName.length === 0 || trimmedName.length > 24) {
      setCustomError("Companion name must be between 1 and 24 characters.");
      return;
    }

    const token = await getFreshAccessToken();
    if (!token) {
      setCustomError("Session expired. Please log in again.");
      return;
    }

    setSavingCustom(true);
    try {
      const res = await fetch("/api/pet/customize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: trimmedName,
          customization: draftCustomization,
        }),
      });

      const data = (await res.json()) as {
        pet?: PetRecord;
        emotion?: PetEmotion;
        weather?: EmotionalWeather;
        error?: string;
      };

      if (!res.ok || !data.pet) {
        setCustomError(data.error ?? "Failed to save customization.");
        return;
      }

      setPet(data.pet);
      setDraftName(data.pet.name);
      setDraftCustomization(normalizeCustomization(data.pet.customization));
      setEmotion(data.emotion ?? emotion);
      setWeather(data.weather ?? weather);
      setCustomNotice("Chassis look and designation saved!");
      triggerCelebration("look", "LOOK EQUIPPED!");
      await fetchLeaderboard();
    } catch {
      setCustomError("Customization link failed. Please try again.");
    } finally {
      setSavingCustom(false);
    }
  }

  function speakReply(text: string) {
    if (!ttsEnabled || !canSpeak || typeof window === "undefined") {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/\*/g, ""));
    utterance.rate = 1.05;
    utterance.pitch = 1.15;
    window.speechSynthesis.speak(utterance);
  }

  function toggleTts() {
    if (!canSpeak) {
      setSpeechNotice("Text-to-speech is not supported in this browser.");
      return;
    }
    setSpeechNotice(null);
    setTtsEnabled((prev) => {
      if (prev && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return !prev;
    });
  }

  function toggleVoiceInput() {
    if (!canRecognize || typeof window === "undefined") {
      setSpeechNotice(
        "Voice recognition is unavailable in this browser. Type below instead."
      );
      return;
    }

    setSpeechNotice(null);

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const w = window as WindowWithSpeech;
    const RecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!RecognitionCtor) {
      setSpeechNotice("Voice recognition is unavailable in this browser.");
      return;
    }

    const recognition = new RecognitionCtor();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? "";
      if (transcript.trim()) {
        setChatInput((prev) =>
          prev.trim() ? `${prev.trim()} ${transcript.trim()}` : transcript.trim()
        );
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      setSpeechNotice("Voice capture stopped. You can type your message below.");
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  }

  async function handleChatSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatSending) {
      return;
    }

    const token = await getFreshAccessToken();
    if (!token) {
      setPetError("Session expired. Please log in again.");
      return;
    }

    setChatInput("");
    setChatMessages((prev) => [
      ...prev,
      { id: nextMsgId(), role: "user", text: trimmed },
    ]);
    setChatSending(true);

    try {
      const res = await fetch("/api/pet/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = (await res.json()) as {
        reply?: string;
        emotion?: PetEmotion;
        weather?: EmotionalWeather;
        pet?: PetRecord;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: nextMsgId(),
            role: "pet",
            text: `*static crackle* ${data.error ?? "Signal weak—try sending that again!"}`,
          },
        ]);
        return;
      }

      if (data.pet) {
        setPet(data.pet);
      }
      if (data.emotion) {
        setEmotion(data.emotion);
      }
      if (data.weather) {
        setWeather(data.weather);
      }

      setChatMessages((prev) => [
        ...prev,
        { id: nextMsgId(), role: "pet", text: data.reply as string },
      ]);

      setIsTalking(true);
      if (talkingTimerRef.current) {
        clearTimeout(talkingTimerRef.current);
      }
      talkingTimerRef.current = setTimeout(() => {
        setIsTalking(false);
      }, 2600);

      speakReply(data.reply);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: nextMsgId(),
          role: "pet",
          text: "*comm link hiccup* Could not reach neural relay just now.",
        },
      ]);
    } finally {
      setChatSending(false);
    }
  }

  // 1. Initial boot loading state
  if (!authReady) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF6F0] text-[#1E1A16]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
          <p className="font-mono text-xs font-semibold tracking-[0.2em] text-teal-800 uppercase">
            Booting Studio Deck...
          </p>
        </div>
      </main>
    );
  }

  // 2. Unauthenticated Landing + Live Leaderboard Preview
  if (!session) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#FAF6F0] text-[#1E1A16]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(168,150,128,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(168,150,128,0.08)_1px,transparent_1px)] bg-[size:48px_48px]" />
          <div className="absolute -top-40 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-amber-200/35 blur-3xl" />
          <div className="absolute right-0 bottom-0 h-96 w-96 rounded-full bg-teal-200/30 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          {/* Top nav */}
          <header className="mb-12 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50 to-emerald-100/70 shadow-[0_6px_16px_-6px_rgba(13,148,136,0.22)]">
                <Bot className="h-5 w-5 text-teal-700" aria-hidden="true" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-[#1E1A16]">
                  TomoGPTchi
                </span>
                <p className="font-mono text-[10px] font-semibold tracking-widest text-teal-700 uppercase">
                  AI Robot Companion
                </p>
              </div>
            </div>

            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-[#DFD5C7] bg-[#FFFDF9] px-4 py-2 text-sm font-semibold text-[#1E1A16] shadow-sm transition hover:border-teal-400 hover:bg-teal-50"
            >
              <span>Log In</span>
              <ArrowRight className="h-4 w-4 text-teal-700" aria-hidden="true" />
            </Link>
          </header>

          {/* Hero */}
          <section className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 font-mono text-xs font-semibold tracking-wider text-teal-800 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                <span>Powered by Gemini AI &amp; Real-Time Telemetry</span>
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-[#1E1A16] sm:text-5xl">
                Raise a Living AI Robot Pet With Memory &amp; Soul
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4A4238]">
                Hatch your cyber-companion, keep its power cells and mood
                charged in real time, shape a unique 5-trait Personality DNA,
                and chat directly with a Gemini-powered mind that remembers your
                shared adventures.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(13,148,136,0.45)] transition hover:brightness-105"
                >
                  <span>Launch Companion / Log In</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9]/95 p-3.5 shadow-[0_8px_20px_-8px_rgba(62,46,30,0.08)]">
                  <Cpu className="mb-1.5 h-4 w-4 text-teal-600" />
                  <p className="text-xs font-semibold text-[#1E1A16]">
                    3 Evolution Stages
                  </p>
                  <p className="text-[11px] text-[#786E62]">
                    Hatchling → MechaCore
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9]/95 p-3.5 shadow-[0_8px_20px_-8px_rgba(62,46,30,0.08)]">
                  <Dna className="mb-1.5 h-4 w-4 text-rose-500" />
                  <p className="text-xs font-semibold text-[#1E1A16]">
                    Personality DNA
                  </p>
                  <p className="text-[11px] text-[#786E62]">
                    5 evolving traits
                  </p>
                </div>
                <div className="col-span-2 rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9]/95 p-3.5 shadow-[0_8px_20px_-8px_rgba(62,46,30,0.08)] sm:col-span-1">
                  <MessageSquare className="mb-1.5 h-4 w-4 text-emerald-600" />
                  <p className="text-xs font-semibold text-[#1E1A16]">
                    Gemini AI Mind
                  </p>
                  <p className="text-[11px] text-[#786E62]">
                    Context-aware chat
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive SVG showcase */}
            <div className="relative overflow-hidden rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9] p-6 shadow-[0_18px_44px_-12px_rgba(62,46,30,0.12)]">
              <WeatherBackdrop weather="sunny" />
              <div className="relative z-10 flex flex-col items-center">
                <RobotPet
                  stage={previewStage}
                  emotion="happy"
                  name="Demo Unit"
                  size="lg"
                  showPedestal
                />
                <div className="mt-3 flex items-center gap-2 rounded-2xl border border-[#E6DDD0] bg-[#F3ECE1] p-1">
                  {(["Hatchling", "SparkBot", "MechaCore"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setPreviewStage(st)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                          previewStage === st
                            ? "border border-[#E6DDD0] bg-white text-[#1E1A16] shadow-sm"
                            : "text-[#786E62] hover:text-[#1E1A16]"
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Public Leaderboard Preview */}
          <section className="mt-14 rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9]/95 p-6 shadow-[0_12px_32px_-8px_rgba(62,46,30,0.09)]">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#1E1A16]">
                  Community Leaderboard Preview
                </h2>
              </div>
              <button
                type="button"
                onClick={fetchLeaderboard}
                disabled={leaderboardLoading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] px-3 py-1.5 text-xs font-semibold text-[#4A4238] transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${leaderboardLoading ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>
            </div>

            {leaderboard.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#786E62]">
                No public robot companions ranked yet. Be the first to hatch
                yours!
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {leaderboard.slice(0, 6).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-2xl border border-[#EAE1D3] bg-[#FBF8F3] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 font-mono text-xs font-bold text-teal-800">
                        #{entry.rank}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#1E1A16]">
                          {entry.name}
                        </p>
                        <p className="text-xs text-[#786E62]">
                          {entry.stage} • {entry.dominantTrait}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-xs font-semibold text-emerald-700">
                        {entry.mood}% Mood
                      </p>
                      <p className="font-mono text-[11px] text-[#786E62]">
                        {entry.xp} XP
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    );
  }

  // 3. Loading pet after authentication
  if (petLoading && !pet && !needsHatch) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF6F0] text-[#1E1A16]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
          <p className="font-mono text-xs font-semibold tracking-[0.2em] text-teal-800 uppercase">
            Syncing Companion Telemetry...
          </p>
        </div>
      </main>
    );
  }

  // 4. Egg Hatching & Naming View
  if (needsHatch || !pet) {
    return (
      <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#FAF6F0] px-4 py-10 text-[#1E1A16]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(168,150,128,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(168,150,128,0.08)_1px,transparent_1px)] bg-[size:44px_44px]" />
          <div className="absolute top-1/3 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-200/35 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/3 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" />
        </div>

        <div className="relative z-10 w-full max-w-lg rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9]/95 p-7 shadow-[0_18px_44px_-12px_rgba(62,46,30,0.14)] backdrop-blur-xl sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <span className="font-mono text-xs text-[#786E62]">
              {session.user.email ?? "Pilot Authenticated"}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] px-3 py-1.5 text-xs font-medium text-[#4A4238] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {petError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{petError}</span>
            </div>
          )}

          {/* 3D Pearlescent Cyber-Egg SVG */}
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="relative mb-4 flex h-44 w-44 items-center justify-center">
              <div className="absolute inset-4 rounded-full bg-teal-300/25 blur-2xl" />
              <svg
                viewBox="0 0 180 200"
                className="animate-egg-wobble relative h-full w-full"
                role="img"
                aria-label="Pearlescent 3D cybernetic robot egg ready to hatch"
              >
                <defs>
                  <radialGradient id="eggShellPearl" cx="35%" cy="24%" r="76%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="46%" stopColor="#E6F8FB" />
                    <stop offset="82%" stopColor="#A5E7F2" />
                    <stop offset="100%" stopColor="#5EC4D8" />
                  </radialGradient>
                  <radialGradient id="eggCoreGlow" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="48%" stopColor="#38F2D6" />
                    <stop offset="100%" stopColor="#0E7490" />
                  </radialGradient>
                  <filter
                    id="eggDropShadow"
                    x="-20%"
                    y="-20%"
                    width="140%"
                    height="150%"
                  >
                    <feDropShadow
                      dx="0"
                      dy="8"
                      stdDeviation="6"
                      floodColor="#3E2E1E"
                      floodOpacity="0.18"
                    />
                  </filter>
                </defs>
                {/* Soft studio floor shadow */}
                <ellipse
                  cx="90"
                  cy="179"
                  rx="48"
                  ry="9.5"
                  fill="rgba(62, 46, 30, 0.16)"
                />
                <g filter="url(#eggDropShadow)">
                  <path
                    d="M90 22 C132 22 150 78 148 124 C146 158 122 174 90 174 C58 174 34 158 32 124 C30 78 48 22 90 22 Z"
                    fill="url(#eggShellPearl)"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                  />
                </g>
                {/* Upper-left specular pearl gloss crescent */}
                <path
                  d="M54 64 C62 42, 76 34, 92 34"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <circle cx="104" cy="36" r="2.8" fill="#FFFFFF" opacity="0.85" />
                {/* Hatch seam glow */}
                <path
                  d="M46 102 L72 92 L90 108 L112 90 L136 104"
                  fill="none"
                  stroke="#0891B2"
                  strokeOpacity="0.55"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx="90"
                  cy="128"
                  r="14"
                  fill="#1F1B17"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <circle
                  cx="90"
                  cy="128"
                  r="7.5"
                  fill="url(#eggCoreGlow)"
                  className="animate-antenna-pulse"
                />
              </svg>
            </div>

            <h1 className="text-2xl font-bold text-[#1E1A16]">
              Initialize Your Cyber-Egg
            </h1>
            <p className="mt-1.5 text-sm text-[#786E62]">
              Choose a unit designation to hatch your TomoGPTchi companion.
            </p>
          </div>

          {hatchError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{hatchError}</span>
            </div>
          )}

          <form onSubmit={handleHatch} className="space-y-4">
            <div>
              <label
                htmlFor="hatch-name"
                className="mb-1.5 block font-mono text-xs font-semibold tracking-wider text-[#4A4238] uppercase"
              >
                Companion Designation
              </label>
              <input
                id="hatch-name"
                type="text"
                maxLength={32}
                value={hatchName}
                onChange={(e) => setHatchName(e.target.value)}
                placeholder="Voltling"
                disabled={hatching}
                className="w-full rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] px-4 py-2.5 text-sm text-[#1E1A16] placeholder-[#9C8F7E] focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {SUGGESTED_NAMES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setHatchName(preset)}
                  className={`rounded-xl border px-2.5 py-1 text-xs font-medium transition ${
                    hatchName === preset
                      ? "border-teal-400 bg-teal-50 text-teal-800"
                      : "border-[#DFD5C7] bg-[#FBF8F3] text-[#786E62] hover:text-[#1E1A16]"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={hatching}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(13,148,136,0.45)] transition hover:brightness-105 disabled:opacity-60"
            >
              {hatching ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Booting Core...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Hatch Companion</span>
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // 5. Hatched Living Room & Dashboard
  const dna = normalizePersonality(pet.personality);
  const dominantTrait = getDominantTrait(dna);
  const topTraits = getTopPersonalityTraits(dna, 2);
  const relationship = getRelationshipLevel(pet.trust, pet.xp);
  const memories = normalizeMemories(pet.memories).slice().reverse();
  const adventures = normalizeAdventures(pet.adventures).slice().reverse();
  const xpInfo = getXpProgress(pet.xp);
  const weatherMeta = WEATHER_META[weather];
  const WeatherIcon = weatherMeta.icon;
  const activeCustomization =
    activeTab === "customize"
      ? (hoverCustomization ?? draftCustomization)
      : normalizeCustomization(pet.customization);
  const previewPetName =
    activeTab === "customize" && draftName.trim()
      ? draftName.trim()
      : pet.name;

  return (
    <main className="min-h-screen bg-[#FAF6F0] text-[#1E1A16]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6DDD0] bg-[#FFFDF9]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50 to-emerald-100/70 shadow-[0_6px_16px_-6px_rgba(13,148,136,0.22)]">
              <Bot className="h-5 w-5 text-teal-700" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-[#1E1A16]">{pet.name}</h1>
                <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-teal-800">
                  {xpInfo.stage}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-800">
                  <HeartHandshake className="h-3 w-3 text-rose-600" aria-hidden="true" />
                  <span>{relationship.level}</span>
                </span>
              </div>
              <p className="font-mono text-[11px] text-[#786E62]">
                TomoGPTchi Studio Deck • Dominant: {dominantTrait}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${weatherMeta.badgeClass}`}
            >
              <WeatherIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{weatherMeta.label}</span>
            </span>

            <button
              type="button"
              onClick={() => {
                if (session.access_token) {
                  loadPet(session.access_token);
                }
              }}
              disabled={petLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] px-3 py-1.5 text-xs font-semibold text-[#4A4238] transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${petLoading ? "animate-spin" : ""}`}
              />
              <span>Sync</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] px-3 py-1.5 text-xs font-semibold text-[#4A4238] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Global error */}
        {petError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{petError}</span>
            </div>
            <button
              type="button"
              onClick={() => setPetError(null)}
              aria-label="Dismiss error"
              className="rounded-md p-1 text-rose-600 hover:bg-rose-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Dismissible Welcome Back Offline Report */}
        {offlineReport && (
          <section
            aria-label="Welcome back offline adventure report"
            className="relative overflow-hidden rounded-3xl border border-teal-200 bg-gradient-to-r from-teal-50/90 via-[#FFFDF9] to-amber-50/90 p-4 shadow-[0_12px_32px_-8px_rgba(62,46,30,0.09)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-100/80 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-teal-800 uppercase">
                    <Sparkles className="h-3 w-3 text-teal-600" />
                    Welcome Back Report
                  </span>
                  <span className="font-mono text-xs text-[#786E62]">
                    Away {offlineReport.elapsedMinutes}m •{" "}
                    {offlineReport.dominantTrait} trait
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#1E1A16]">
                  {offlineReport.title}
                </h2>
                <p className="text-sm text-[#4A4238]">
                  {offlineReport.summary}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-800">
                    +{offlineReport.moodEffect} Mood
                  </span>
                  <span className="rounded-md bg-teal-100 px-2 py-0.5 font-mono text-xs font-semibold text-teal-800">
                    +{offlineReport.xpEarned} XP
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOfflineReport(null)}
                aria-label="Dismiss offline report"
                className="rounded-lg border border-[#DFD5C7] bg-white p-1.5 text-[#786E62] transition hover:text-[#1E1A16]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {/* Main 2-column dashboard */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Living Room, Care Controls & Telemetry */}
          <div className="space-y-6 lg:col-span-5">
            {/* Robot Living Room Stage */}
            <section className="relative overflow-hidden rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9] p-6 shadow-[0_14px_36px_-10px_rgba(62,46,30,0.11)]">
              <WeatherBackdrop weather={weather} />

              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="mb-2 flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-white/95 px-3 py-1 font-mono text-xs font-semibold text-[#1E1A16] shadow-sm">
                    <Activity className="h-3.5 w-3.5 text-teal-600" />
                    <span>{EMOTION_LABELS[emotion]}</span>
                  </span>
                  <span className="rounded-full border border-[#E6DDD0] bg-[#F6F0E6]/95 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-[#4A4238] uppercase">
                    Living Room
                  </span>
                </div>

                <div className="relative my-2 flex w-full items-center justify-center py-6 sm:py-4">
                  {/* 4 Clickable Interactive Room Hotspots */}
                  {ROOM_HOTSPOTS.map((spot) => {
                    const SpotIcon = spot.icon;
                    const isSpotActive = activeAction === spot.action;
                    const isSpotBusy = carePending === spot.action;
                    return (
                      <button
                        key={spot.action}
                        type="button"
                        onClick={() => handleCareAction(spot.action)}
                        disabled={Boolean(carePending)}
                        title={spot.hint}
                        aria-label={`${spot.label}: ${spot.hint}`}
                        className={`group absolute z-20 inline-flex items-center gap-1.5 rounded-xl border bg-[#FFFDF9]/95 px-2.5 py-1.5 shadow-sm backdrop-blur-md transition-all hover:scale-105 hover:bg-white focus:ring-2 focus:ring-teal-500/40 focus:outline-none disabled:opacity-60 ${spot.posClass} ${spot.ringClass} ${
                          isSpotActive
                            ? "ring-2 ring-teal-500/70 shadow-md"
                            : ""
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${spot.dotClass} ${isSpotActive ? "animate-ping" : ""}`}
                        />
                        {isSpotBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <SpotIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span className="font-mono text-[10px] font-semibold tracking-wide">
                          {spot.shortLabel}
                        </span>
                        <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 rounded-md border border-[#E6DDD0] bg-[#FFFDF9] px-2 py-0.5 font-mono text-[10px] whitespace-nowrap text-[#1E1A16] shadow-md group-hover:block group-focus-visible:block">
                          {spot.label}
                        </span>
                      </button>
                    );
                  })}

                  {/* Celebration Micro-Animation Overlay */}
                  {celebration && (
                    <div
                      key={celebration.id}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
                    >
                      <span
                        className={`animate-celebrate-ring absolute h-44 w-44 rounded-full border-2 ${
                          celebration.tone === "levelup"
                            ? "border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.4)]"
                            : celebration.tone === "look"
                              ? "border-violet-400 shadow-[0_0_24px_rgba(139,92,246,0.4)]"
                              : "border-teal-400 shadow-[0_0_24px_rgba(20,184,166,0.4)]"
                        }`}
                      />
                      <span
                        className={`animate-celebrate-ring absolute h-32 w-32 rounded-full border ${
                          celebration.tone === "levelup"
                            ? "border-rose-400"
                            : "border-emerald-400"
                        }`}
                        style={{ animationDelay: "0.12s" }}
                      />
                      {CELEBRATION_SPARKS.map((spark, idx) => (
                        <span
                          key={idx}
                          className={`animate-celebrate-burst absolute top-1/2 left-1/2 h-2 w-2 rounded-full ${
                            celebration.tone === "levelup"
                              ? "bg-amber-400"
                              : celebration.tone === "look"
                                ? "bg-violet-400"
                                : "bg-teal-400"
                          }`}
                          style={
                            {
                              "--tx": spark.tx,
                              "--ty": spark.ty,
                              animationDelay: spark.delay,
                            } as CSSProperties
                          }
                        />
                      ))}
                      <span
                        className={`animate-celebrate-toast absolute top-3 left-1/2 rounded-full border px-3 py-0.5 font-mono text-[11px] font-bold tracking-wider uppercase shadow-md ${
                          celebration.tone === "levelup"
                            ? "border-amber-300 bg-amber-50 text-amber-900"
                            : celebration.tone === "look"
                              ? "border-violet-300 bg-violet-50 text-violet-900"
                              : "border-teal-300 bg-teal-50 text-teal-900"
                        }`}
                      >
                        {celebration.label}
                      </span>
                    </div>
                  )}

                  <RobotPet
                    stage={xpInfo.stage}
                    emotion={emotion}
                    activeAction={activeAction}
                    isTalking={isTalking}
                    name={previewPetName}
                    size="lg"
                    customization={activeCustomization}
                    showPedestal
                  />
                </div>

                <p className="mt-3 rounded-xl border border-[#EAE1D3] bg-[#FBF8F3]/95 px-3.5 py-2 text-xs text-[#4A4238]">
                  {pet.personality_notes}
                </p>
              </div>
            </section>

            {/* Tactile Arcade Care Action Dock */}
            <section className="rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9] p-5 shadow-[0_12px_32px_-8px_rgba(62,46,30,0.09)]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-mono text-xs font-semibold tracking-wider text-[#4A4238] uppercase">
                  Studio Care Dock
                </h2>
                <span className="font-mono text-[10px] font-semibold text-teal-700 uppercase">
                  6 Protocols
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {CARE_ACTIONS.map((item) => {
                  const Icon = item.icon;
                  const isBusy = carePending === item.action;
                  const isActive = activeAction === item.action;
                  return (
                    <button
                      key={item.action}
                      type="button"
                      onClick={() => handleCareAction(item.action)}
                      disabled={Boolean(carePending)}
                      className={`group flex flex-col items-start rounded-2xl border border-[#E6DDD0] border-b-4 bg-[#FBF8F3] px-3.5 py-3 text-left transition-all active:translate-y-0.5 active:border-b-2 ${item.accent} ${
                        isActive ? "ring-2 ring-teal-400/60" : ""
                      } disabled:opacity-60`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-xl border ${item.iconBg}`}
                        >
                          <Icon className={`h-4 w-4 ${item.iconColor}`} />
                        </span>
                        {isBusy && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
                        )}
                      </div>
                      <span className="mt-2.5 text-sm font-bold text-[#1E1A16]">
                        {item.label}
                      </span>
                      <span className="font-mono text-[10px] text-[#786E62]">
                        {item.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Telemetry & XP Bars */}
            <section className="rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9] p-5 shadow-[0_12px_32px_-8px_rgba(62,46,30,0.09)]">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-mono text-xs font-semibold tracking-wider text-[#4A4238] uppercase">
                  Live Telemetry
                </h2>
                <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-teal-800">
                  {pet.xp} XP
                </span>
              </div>

              <div className="space-y-3">
                {(
                  [
                    {
                      label: "Hunger",
                      value: pet.hunger,
                      invert: false,
                      icon: Utensils,
                      iconClass: "text-emerald-600",
                    },
                    {
                      label: "Energy",
                      value: pet.energy,
                      invert: false,
                      icon: BatteryCharging,
                      iconClass: "text-amber-600",
                    },
                    {
                      label: "Happiness",
                      value: pet.mood,
                      invert: false,
                      icon: Sparkles,
                      iconClass: "text-sky-600",
                    },
                    {
                      label: "Loneliness",
                      value: pet.loneliness,
                      invert: true,
                      icon: HeartHandshake,
                      iconClass: "text-rose-500",
                    },
                    {
                      label: "Trust",
                      value: pet.trust,
                      invert: false,
                      icon: ShieldCheck,
                      iconClass: "text-teal-600",
                    },
                  ] as const
                ).map((stat) => {
                  const StatIcon = stat.icon;
                  return (
                    <div key={stat.label}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#4A4238]">
                          <StatIcon
                            className={`h-3.5 w-3.5 ${stat.iconClass}`}
                            aria-hidden="true"
                          />
                          <span>{stat.label}</span>
                        </span>
                        <span className="font-mono font-semibold text-[#1E1A16]">
                          {stat.value}%
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-[#EDE5D8] p-0.5 ring-1 ring-[#DFD5C7]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${getBarColor(stat.value, stat.invert)}`}
                          style={{ width: `${stat.value}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* XP Evolution Progress */}
              <div className="mt-5 border-t border-[#EAE1D3] pt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-teal-800">
                    <Award className="h-3.5 w-3.5 text-teal-600" />
                    {xpInfo.nextStage
                      ? `Evolution → ${xpInfo.nextStage}`
                      : "Final Form: MechaCore"}
                  </span>
                  <span className="font-mono text-[#786E62]">
                    {xpInfo.nextStage
                      ? `${xpInfo.remaining} XP left`
                      : "MAX STAGE"}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#EDE5D8] p-0.5 ring-1 ring-[#DFD5C7]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-500 via-emerald-400 to-amber-400 transition-all duration-500"
                    style={{ width: `${xpInfo.percent}%` }}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: AI Companion Chat + Switchable Knowledge Tabs */}
          <div className="space-y-6 lg:col-span-7">
            {/* Live Gemini AI Companion Chat */}
            <section className="flex h-[430px] flex-col rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9] p-5 shadow-[0_12px_32px_-8px_rgba(62,46,30,0.09)]">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE1D3] pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-teal-600" />
                  <h2 className="font-mono text-xs font-semibold tracking-wider text-[#1E1A16] uppercase">
                    Gemini AI Companion Link
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    aria-label={
                      isListening ? "Stop voice input" : "Start voice input"
                    }
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-medium transition ${
                      isListening
                        ? "border-rose-300 bg-rose-50 text-rose-800"
                        : "border-[#DFD5C7] bg-[#FBF8F3] text-[#4A4238] hover:border-teal-400 hover:text-teal-800"
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="h-3.5 w-3.5" />
                    ) : (
                      <Mic className="h-3.5 w-3.5" />
                    )}
                    <span>{isListening ? "Listening" : "Voice"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleTts}
                    aria-label={
                      ttsEnabled ? "Disable voice playback" : "Enable voice playback"
                    }
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-medium transition ${
                      ttsEnabled
                        ? "border-teal-300 bg-teal-50 text-teal-800"
                        : "border-[#DFD5C7] bg-[#FBF8F3] text-[#4A4238] hover:border-teal-400 hover:text-teal-800"
                    }`}
                  >
                    {ttsEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span>TTS</span>
                  </button>
                </div>
              </div>

              {speechNotice && (
                <p className="mb-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
                  {speechNotice}
                </p>
              )}

              <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white shadow-sm"
                          : "border border-[#E6DDD0] bg-[#FBF8F3] text-[#1E1A16]"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {chatSending && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E6DDD0] bg-[#FBF8F3] px-4 py-2.5 text-xs font-medium text-teal-800">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
                      <span>{pet.name} is thinking...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleChatSubmit} className="mt-3 flex gap-2">
                <input
                  type="text"
                  maxLength={500}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Message ${pet.name}...`}
                  disabled={chatSending}
                  className="flex-1 rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] px-4 py-2.5 text-sm text-[#1E1A16] placeholder-[#9C8F7E] focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={chatSending || !chatInput.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </section>

            {/* Switchable Tabs */}
            <section className="rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9] p-5 shadow-[0_12px_32px_-8px_rgba(62,46,30,0.09)]">
              <div
                role="tablist"
                aria-label="Companion insights"
                className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E6DDD0] bg-[#F3ECE1] p-1 sm:grid-cols-5"
              >
                {(
                  [
                    { id: "dna", label: "DNA", icon: Dna },
                    { id: "memories", label: "Memories", icon: History },
                    { id: "adventures", label: "Adventures", icon: Compass },
                    { id: "customize", label: "Customize", icon: Palette },
                    { id: "leaderboard", label: "Leaderboard", icon: Trophy },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setActiveTab(tab.id);
                        if (tab.id !== "customize") {
                          setHoverCustomization(null);
                        }
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                        selected
                          ? "border border-[#E6DDD0] bg-white text-[#1E1A16] shadow-sm"
                          : "text-[#786E62] hover:text-[#1E1A16]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeTab === "dna" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#786E62]">
                    <span>Adaptive neural traits shaped by care actions</span>
                    <span className="font-mono font-semibold text-teal-800 uppercase">
                      Dominant: {dominantTrait}
                    </span>
                  </div>

                  <div className="grid items-center gap-5 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <PersonalityRadarChart
                        dna={dna}
                        dominantTrait={dominantTrait}
                      />
                    </div>

                    <div className="space-y-3 sm:col-span-7">
                      {TRAIT_META.map((trait) => {
                        const value = dna[trait.key];
                        const isDominant = dominantTrait === trait.key;
                        return (
                          <div key={trait.key}>
                            <div className="mb-1 flex items-center justify-between text-xs">
                              <span className="font-semibold text-[#1E1A16]">
                                {trait.label}{" "}
                                {isDominant && (
                                  <span className="ml-1 rounded-md bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-teal-800">
                                    PRIMARY
                                  </span>
                                )}
                              </span>
                              <span className="font-mono font-semibold text-[#4A4238]">
                                {value}/100
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-[#EDE5D8]">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${trait.barClass}`}
                                style={{ width: `${value}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "memories" && (
                <div className="space-y-4">
                  {/* Time Capsule Summary Card */}
                  <div className="rounded-2xl border border-[#E6DDD0] bg-gradient-to-br from-[#FFFDF9] via-[#FBF6EE] to-teal-50/45 p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-teal-600" aria-hidden="true" />
                        <h3 className="font-mono text-xs font-bold tracking-wider text-teal-800 uppercase">
                          Time Capsule
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-800">
                        <HeartHandshake className="h-3 w-3 text-rose-600" aria-hidden="true" />
                        <span>{relationship.level}</span>
                      </span>
                    </div>

                    <div className="mb-3">
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span className="font-medium text-[#4A4238]">
                          Relationship Progression
                        </span>
                        <span className="font-mono font-semibold text-rose-700">
                          {relationship.nextThreshold === null
                            ? "MAX BOND"
                            : `${relationship.progressPercent}% to next milestone`}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#EDE5D8]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-rose-400 via-amber-400 to-teal-500 transition-all duration-500"
                          style={{ width: `${relationship.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <div className="rounded-xl border border-[#EAE1D3] bg-white/90 p-2.5">
                        <p className="font-mono text-[10px] font-semibold tracking-wider text-[#786E62] uppercase">
                          Dominant DNA
                        </p>
                        <p className="mt-1 text-xs font-semibold text-teal-800">
                          {topTraits
                            .map((t) => `${t.trait} ${t.score}`)
                            .join(" • ")}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#EAE1D3] bg-white/90 p-2.5">
                        <p className="font-mono text-[10px] font-semibold tracking-wider text-[#786E62] uppercase">
                          Total Memories
                        </p>
                        <p className="mt-1 font-mono text-xs font-bold text-[#1E1A16]">
                          {memories.length} / 25
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#EAE1D3] bg-white/90 p-2.5">
                        <p className="font-mono text-[10px] font-semibold tracking-wider text-[#786E62] uppercase">
                          Offline Adventures
                        </p>
                        <p className="mt-1 truncate text-xs font-semibold text-emerald-700">
                          {adventures.length > 0
                            ? `${adventures.length} • ${adventures[0].title}`
                            : "0 logged yet"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                    {memories.length === 0 ? (
                      <p className="py-6 text-center text-sm text-[#786E62]">
                        No memories logged yet. Interact with {pet.name} to
                        create your first milestone!
                      </p>
                    ) : (
                      memories.map((memory) => (
                        <div
                          key={memory.id}
                          className="rounded-2xl border border-[#EAE1D3] bg-[#FBF8F3] p-3.5"
                        >
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#1E1A16]">
                              {memory.title}
                            </span>
                            <span className="rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-teal-800 uppercase">
                              {memory.type}
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-[#4A4238]">
                            {memory.summary}
                          </p>
                          <p className="mt-1.5 font-mono text-[10px] text-[#786E62]">
                            {formatTimestamp(memory.timestamp)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeTab === "adventures" && (
                <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                  {adventures.length === 0 ? (
                    <p className="py-6 text-center text-sm text-[#786E62]">
                      When you return after at least 2 minutes away,{" "}
                      {pet.name}&apos;s solo room adventures will appear here.
                    </p>
                  ) : (
                    adventures.map((adv) => (
                      <div
                        key={adv.id}
                        className="rounded-2xl border border-[#EAE1D3] bg-[#FBF8F3] p-3.5"
                      >
                        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#1E1A16]">
                            {adv.title}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-teal-700">
                            {adv.elapsedMinutes}m away • +{adv.xpEarned} XP
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[#4A4238]">
                          {adv.summary}
                        </p>
                        <p className="mt-1.5 font-mono text-[10px] text-[#786E62]">
                          Trait: {adv.dominantTrait} •{" "}
                          {formatTimestamp(adv.timestamp)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "customize" && (
                <TomoGearShop
                  petName={pet.name}
                  stage={xpInfo.stage}
                  emotion={emotion}
                  petXp={pet.xp}
                  savedCustomization={normalizeCustomization(pet.customization)}
                  draftName={draftName}
                  draftCustomization={draftCustomization}
                  saving={savingCustom}
                  error={customError}
                  notice={customNotice}
                  onDraftNameChange={(name) => {
                    setDraftName(name);
                    setCustomNotice(null);
                  }}
                  onDraftCustomizationChange={(next) => {
                    setDraftCustomization(next);
                    setCustomNotice(null);
                  }}
                  onHoverPreviewChange={setHoverCustomization}
                  onReset={() => {
                    setDraftName(pet.name);
                    setDraftCustomization(
                      normalizeCustomization(pet.customization)
                    );
                    setHoverCustomization(null);
                    setCustomError(null);
                    setCustomNotice(null);
                  }}
                  onSave={handleSaveCustomization}
                />
              )}

              {activeTab === "leaderboard" && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs text-[#786E62]">
                      Top 10 happiest &amp; highest-XP public companions
                    </span>
                    <button
                      type="button"
                      onClick={fetchLeaderboard}
                      disabled={leaderboardLoading}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] px-2.5 py-1 text-xs font-semibold text-[#4A4238] hover:border-teal-400 hover:text-teal-800"
                    >
                      <RefreshCw
                        className={`h-3 w-3 ${leaderboardLoading ? "animate-spin" : ""}`}
                      />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {leaderboard.length === 0 ? (
                    <p className="py-6 text-center text-sm text-[#786E62]">
                      Leaderboard has no public companions yet.
                    </p>
                  ) : (
                    <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                      {leaderboard.map((entry) => (
                        <div
                          key={entry.id}
                          className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 ${
                            entry.id === pet.id
                              ? "border-teal-400 bg-teal-50/75"
                              : "border-[#EAE1D3] bg-[#FBF8F3]"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-teal-200 bg-white font-mono text-xs font-bold text-teal-800">
                              #{entry.rank}
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[#1E1A16]">
                                {entry.name}{" "}
                                {entry.id === pet.id && (
                                  <span className="ml-1 font-mono text-[10px] font-semibold text-teal-700">
                                    (YOU)
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-[#786E62]">
                                {entry.stage} • {entry.dominantTrait}
                              </p>
                            </div>
                          </div>
                          <div className="text-right font-mono text-xs">
                            <p className="font-semibold text-emerald-700">
                              {entry.mood}% Mood
                            </p>
                            <p className="text-[11px] text-[#786E62]">
                              {entry.xp} XP
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
