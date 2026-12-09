"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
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
  CheckCircle2,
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
  RotateCcw,
  Send,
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
  type ChassisColor,
  type EmotionalWeather,
  type EvolutionStage,
  type OfflineAdventure,
  type PersonalityTrait,
  type PetAccessory,
  type PetCustomization,
  type PetEmotion,
  type PetRecord,
  type VisorStyle,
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

const CHASSIS_OPTIONS: ReadonlyArray<{
  id: ChassisColor;
  label: string;
  swatch: string;
}> = [
  { id: "cyan", label: "Cyber Cyan", swatch: "bg-cyan-400" },
  { id: "emerald", label: "Bio Emerald", swatch: "bg-emerald-400" },
  { id: "amber", label: "Solar Amber", swatch: "bg-amber-400" },
  { id: "violet", label: "Nebula Violet", swatch: "bg-violet-400" },
  { id: "rose", label: "Plasma Rose", swatch: "bg-rose-400" },
];

const VISOR_OPTIONS: ReadonlyArray<{ id: VisorStyle; label: string }> = [
  { id: "standard", label: "Standard" },
  { id: "cyber-visor", label: "Cyber Visor" },
  { id: "pixel-heart", label: "Pixel Heart" },
  { id: "scanner", label: "Scanner" },
];

const ACCESSORY_OPTIONS: ReadonlyArray<{ id: PetAccessory; label: string }> = [
  { id: "antenna", label: "Antenna" },
  { id: "halo", label: "Energy Halo" },
  { id: "cat-ears", label: "Cat Ears" },
  { id: "crown", label: "Cyber Crown" },
];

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
}> = [
  {
    action: "feed",
    label: "Feed",
    hint: "+30 Hunger",
    icon: Utensils,
    accent: "hover:border-emerald-400/50 hover:bg-emerald-500/10",
  },
  {
    action: "charge",
    label: "Charge",
    hint: "+35 Energy",
    icon: BatteryCharging,
    accent: "hover:border-amber-400/50 hover:bg-amber-500/10",
  },
  {
    action: "play",
    label: "Play",
    hint: "+25 Mood",
    icon: Gamepad2,
    accent: "hover:border-sky-400/50 hover:bg-sky-500/10",
  },
  {
    action: "sleep",
    label: "Sleep",
    hint: "+40 Energy",
    icon: Moon,
    accent: "hover:border-violet-400/50 hover:bg-violet-500/10",
  },
  {
    action: "comfort",
    label: "Comfort",
    hint: "-30 Lonely",
    icon: HeartHandshake,
    accent: "hover:border-pink-400/50 hover:bg-pink-500/10",
  },
  {
    action: "explore",
    label: "Explore",
    hint: "+18 XP",
    icon: Compass,
    accent: "hover:border-cyan-400/50 hover:bg-cyan-500/10",
  },
];

const WEATHER_META: Record<
  EmotionalWeather,
  { label: string; badgeClass: string; icon: typeof Sun }
> = {
  sunny: {
    label: "Sunny Orbit",
    badgeClass: "border-amber-400/35 bg-amber-500/10 text-amber-200",
    icon: Sun,
  },
  rainy: {
    label: "Ion Drizzle",
    badgeClass: "border-sky-400/35 bg-sky-500/10 text-sky-200",
    icon: CloudRain,
  },
  stormy: {
    label: "Solar Storm",
    badgeClass: "border-rose-400/35 bg-rose-500/10 text-rose-200",
    icon: CloudLightning,
  },
  starry: {
    label: "Starlit Standby",
    badgeClass: "border-violet-400/35 bg-violet-500/10 text-violet-200",
    icon: Moon,
  },
  calm: {
    label: "Calm Nebula",
    badgeClass: "border-teal-400/35 bg-teal-500/10 text-teal-200",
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
  { key: "curiosity", label: "Curiosity", barClass: "bg-cyan-400" },
  { key: "playfulness", label: "Playfulness", barClass: "bg-sky-400" },
  { key: "affection", label: "Affection", barClass: "bg-pink-400" },
  { key: "independence", label: "Independence", barClass: "bg-violet-400" },
  { key: "confidence", label: "Confidence", barClass: "bg-amber-400" },
];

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
    return "bg-gradient-to-r from-cyan-400 to-emerald-400";
  }
  if (score >= 40) {
    return "bg-gradient-to-r from-amber-400 to-yellow-300";
  }
  return "bg-gradient-to-r from-rose-500 to-orange-400";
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

  // Care actions state
  const [carePending, setCarePending] = useState<CareAction | null>(null);
  const [activeAction, setActiveAction] = useState<CareAction | null>(null);
  const actionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

      setPet(data.pet);
      setDraftName(data.pet.name);
      setDraftCustomization(normalizeCustomization(data.pet.customization));
      setEmotion(data.emotion ?? "happy");
      setWeather(data.weather ?? "calm");
      setActiveAction(action);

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
      <main className="flex min-h-screen items-center justify-center bg-[#050814] text-slate-200">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
          <p className="font-mono text-xs tracking-[0.2em] text-cyan-300 uppercase">
            Booting Neural Deck...
          </p>
        </div>
      </main>
    );
  }

  // 2. Unauthenticated Landing + Live Leaderboard Preview
  if (!session) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#050814] text-slate-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(34,211,238,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(34,211,238,0.05)_1px,transparent_1px)] bg-[size:48px_48px]" />
          <div className="absolute -top-40 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-cyan-500/15 blur-3xl" />
          <div className="absolute right-0 bottom-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          {/* Top nav */}
          <header className="mb-12 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-slate-900/90 shadow-[0_0_20px_rgba(34,211,238,0.25)]">
                <Bot className="h-5 w-5 text-cyan-300" aria-hidden="true" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-white">
                  TomoGPTchi
                </span>
                <p className="font-mono text-[10px] tracking-widest text-cyan-300/80 uppercase">
                  AI Robot Companion
                </p>
              </div>
            </div>

            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/25"
            >
              <span>Log In</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </header>

          {/* Hero */}
          <section className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 font-mono text-xs tracking-wider text-cyan-300 uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Powered by Gemini AI &amp; Real-Time Telemetry</span>
              </div>

              <h1 className="bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
                Raise a Living AI Robot Pet With Memory &amp; Soul
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
                Hatch your cyber-companion, keep its power cells and mood
                charged in real time, shape a unique 5-trait Personality DNA,
                and chat directly with a Gemini-powered mind that remembers your
                shared adventures.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.4)] transition hover:brightness-110"
                >
                  <span>Launch Companion / Log In</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                  <Cpu className="mb-1.5 h-4 w-4 text-cyan-300" />
                  <p className="text-xs font-semibold text-slate-200">
                    3 Evolution Stages
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Hatchling → MechaCore
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                  <Dna className="mb-1.5 h-4 w-4 text-pink-300" />
                  <p className="text-xs font-semibold text-slate-200">
                    Personality DNA
                  </p>
                  <p className="text-[11px] text-slate-400">
                    5 evolving traits
                  </p>
                </div>
                <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3 sm:col-span-1">
                  <MessageSquare className="mb-1.5 h-4 w-4 text-emerald-300" />
                  <p className="text-xs font-semibold text-slate-200">
                    Gemini AI Mind
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Context-aware chat
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive SVG showcase */}
            <div className="relative overflow-hidden rounded-2xl border border-cyan-500/25 bg-slate-900/75 p-6 backdrop-blur-xl">
              <WeatherBackdrop weather="sunny" />
              <div className="relative z-10 flex flex-col items-center">
                <RobotPet
                  stage={previewStage}
                  emotion="happy"
                  name="Demo Unit"
                  size="lg"
                />
                <div className="mt-2 flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/80 p-1">
                  {(["Hatchling", "SparkBot", "MechaCore"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setPreviewStage(st)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          previewStage === st
                            ? "bg-cyan-500/20 text-cyan-200 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.4)]"
                            : "text-slate-400 hover:text-slate-200"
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
          <section className="mt-14 rounded-2xl border border-slate-800/90 bg-slate-900/65 p-6 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Trophy className="h-5 w-5 text-amber-400" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-white">
                  Community Leaderboard Preview
                </h2>
              </div>
              <button
                type="button"
                onClick={fetchLeaderboard}
                disabled={leaderboardLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-xs text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-200"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${leaderboardLoading ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>
            </div>

            {leaderboard.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">
                No public robot companions ranked yet. Be the first to hatch
                yours!
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {leaderboard.slice(0, 6).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/15 font-mono text-xs font-bold text-cyan-300">
                        #{entry.rank}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {entry.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {entry.stage} • {entry.dominantTrait}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-xs font-semibold text-emerald-300">
                        {entry.mood}% Mood
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">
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
      <main className="flex min-h-screen items-center justify-center bg-[#050814] text-slate-200">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
          <p className="font-mono text-xs tracking-[0.2em] text-cyan-300 uppercase">
            Syncing Companion Telemetry...
          </p>
        </div>
      </main>
    );
  }

  // 4. Egg Hatching & Naming View
  if (needsHatch || !pet) {
    return (
      <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#050814] px-4 py-10 text-slate-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(34,211,238,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(34,211,238,0.05)_1px,transparent_1px)] bg-[size:44px_44px]" />
          <div className="absolute top-1/3 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/15 blur-3xl" />
        </div>

        <div className="relative z-10 w-full max-w-lg rounded-2xl border border-cyan-500/25 bg-slate-900/80 p-7 shadow-[0_0_60px_-15px_rgba(34,211,238,0.3)] backdrop-blur-xl sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <span className="font-mono text-xs text-slate-400">
              {session.user.email ?? "Pilot Authenticated"}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-300 transition hover:border-rose-500/40 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {petError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-950/45 px-3.5 py-3 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{petError}</span>
            </div>
          )}

          {/* Cyber-Egg SVG */}
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="relative mb-4 flex h-44 w-44 items-center justify-center">
              <div className="absolute inset-4 rounded-full bg-cyan-400/20 blur-2xl" />
              <svg
                viewBox="0 0 180 200"
                className="animate-egg-wobble relative h-full w-full"
                role="img"
                aria-label="Glowing cybernetic robot egg ready to hatch"
              >
                <defs>
                  <linearGradient id="eggShell" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#334155" />
                    <stop offset="55%" stopColor="#1e293b" />
                    <stop offset="100%" stopColor="#0f172a" />
                  </linearGradient>
                </defs>
                <ellipse
                  cx="90"
                  cy="178"
                  rx="48"
                  ry="9"
                  fill="rgba(34,211,238,0.2)"
                />
                <path
                  d="M90 22 C132 22 150 78 148 124 C146 158 122 174 90 174 C58 174 34 158 32 124 C30 78 48 22 90 22 Z"
                  fill="url(#eggShell)"
                  stroke="#22d3ee"
                  strokeWidth="3"
                />
                <path
                  d="M46 102 L72 92 L90 108 L112 90 L136 104"
                  fill="none"
                  stroke="#67e8f9"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx="90"
                  cy="128"
                  r="14"
                  fill="#020617"
                  stroke="#22d3ee"
                  strokeWidth="2.5"
                />
                <circle
                  cx="90"
                  cy="128"
                  r="7"
                  fill="#22d3ee"
                  className="animate-antenna-pulse"
                />
              </svg>
            </div>

            <h1 className="text-2xl font-bold text-white">
              Initialize Your Cyber-Egg
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Choose a unit designation to hatch your TomoGPTchi companion.
            </p>
          </div>

          {hatchError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-950/45 px-3.5 py-2.5 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{hatchError}</span>
            </div>
          )}

          <form onSubmit={handleHatch} className="space-y-4">
            <div>
              <label
                htmlFor="hatch-name"
                className="mb-1.5 block font-mono text-xs tracking-wider text-slate-300 uppercase"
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
                className="w-full rounded-xl border border-slate-700 bg-slate-950/85 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {SUGGESTED_NAMES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setHatchName(preset)}
                  className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                    hatchName === preset
                      ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-700 bg-slate-950/70 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={hatching}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.35)] transition hover:brightness-110 disabled:opacity-60"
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
      ? draftCustomization
      : normalizeCustomization(pet.customization);
  const previewPetName =
    activeTab === "customize" && draftName.trim()
      ? draftName.trim()
      : pet.name;

  return (
    <main className="min-h-screen bg-[#050814] text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#050814]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-slate-900 shadow-[0_0_18px_rgba(34,211,238,0.25)]">
              <Bot className="h-5 w-5 text-cyan-300" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-white">{pet.name}</h1>
                <span className="rounded-full border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-cyan-200">
                  {xpInfo.stage}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-pink-400/35 bg-pink-500/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-pink-200">
                  <HeartHandshake className="h-3 w-3" aria-hidden="true" />
                  <span>{relationship.level}</span>
                </span>
              </div>
              <p className="font-mono text-[11px] text-slate-400">
                TomoGPTchi Command Deck • Dominant: {dominantTrait}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${weatherMeta.badgeClass}`}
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-200"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${petLoading ? "animate-spin" : ""}`}
              />
              <span>Sync</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500/40 hover:text-rose-200"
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
            className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-rose-950/45 px-4 py-3 text-sm text-rose-200"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{petError}</span>
            </div>
            <button
              type="button"
              onClick={() => setPetError(null)}
              aria-label="Dismiss error"
              className="rounded-md p-1 text-rose-300 hover:bg-rose-900/50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Dismissible Welcome Back Offline Report */}
        {offlineReport && (
          <section
            aria-label="Welcome back offline adventure report"
            className="relative overflow-hidden rounded-2xl border border-cyan-400/35 bg-gradient-to-r from-cyan-950/75 via-slate-900/90 to-indigo-950/75 p-4 shadow-[0_0_35px_-10px_rgba(34,211,238,0.3)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-200 uppercase">
                    <Sparkles className="h-3 w-3" />
                    Welcome Back Report
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    Away {offlineReport.elapsedMinutes}m •{" "}
                    {offlineReport.dominantTrait} trait
                  </span>
                </div>
                <h2 className="text-base font-semibold text-white">
                  {offlineReport.title}
                </h2>
                <p className="text-sm text-slate-300">
                  {offlineReport.summary}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs text-emerald-300">
                    +{offlineReport.moodEffect} Mood
                  </span>
                  <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono text-xs text-cyan-300">
                    +{offlineReport.xpEarned} XP
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOfflineReport(null)}
                aria-label="Dismiss offline report"
                className="rounded-lg border border-slate-700 bg-slate-950/60 p-1.5 text-slate-400 transition hover:text-white"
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
            <section className="relative overflow-hidden rounded-2xl border border-cyan-500/25 bg-slate-900/75 p-6 backdrop-blur-xl">
              <WeatherBackdrop weather={weather} />

              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="mb-2 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/75 px-3 py-1 font-mono text-xs text-cyan-200">
                    <Activity className="h-3.5 w-3.5 text-cyan-400" />
                    <span>{EMOTION_LABELS[emotion]}</span>
                  </span>
                </div>

                <RobotPet
                  stage={xpInfo.stage}
                  emotion={emotion}
                  activeAction={activeAction}
                  isTalking={isTalking}
                  name={previewPetName}
                  size="lg"
                  customization={activeCustomization}
                />

                <p className="mt-2 max-w-sm text-xs text-slate-300">
                  {pet.personality_notes}
                </p>
              </div>
            </section>

            {/* Care Action Buttons */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 backdrop-blur-xl">
              <h2 className="mb-3 font-mono text-xs tracking-wider text-slate-300 uppercase">
                Care Protocols
              </h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {CARE_ACTIONS.map((item) => {
                  const Icon = item.icon;
                  const isBusy = carePending === item.action;
                  return (
                    <button
                      key={item.action}
                      type="button"
                      onClick={() => handleCareAction(item.action)}
                      disabled={Boolean(carePending)}
                      className={`flex flex-col items-start rounded-xl border border-slate-800 bg-slate-950/75 px-3.5 py-2.5 text-left transition ${item.accent} disabled:opacity-60`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <Icon className="h-4 w-4 text-cyan-300" />
                        {isBusy && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" />
                        )}
                      </div>
                      <span className="mt-2 text-sm font-semibold text-white">
                        {item.label}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {item.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Telemetry & XP Bars */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-mono text-xs tracking-wider text-slate-300 uppercase">
                  Live Telemetry
                </h2>
                <span className="font-mono text-xs text-cyan-300">
                  {pet.xp} XP
                </span>
              </div>

              <div className="space-y-3">
                {(
                  [
                    { label: "Hunger", value: pet.hunger, invert: false },
                    { label: "Energy", value: pet.energy, invert: false },
                    { label: "Happiness", value: pet.mood, invert: false },
                    { label: "Loneliness", value: pet.loneliness, invert: true },
                    { label: "Trust", value: pet.trust, invert: false },
                  ] as const
                ).map((stat) => (
                  <div key={stat.label}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-slate-300">{stat.label}</span>
                      <span className="font-mono text-slate-200">
                        {stat.value}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-950">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${getBarColor(stat.value, stat.invert)}`}
                        style={{ width: `${stat.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* XP Evolution Progress */}
              <div className="mt-5 border-t border-slate-800 pt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-cyan-200">
                    <Award className="h-3.5 w-3.5 text-cyan-400" />
                    {xpInfo.nextStage
                      ? `Evolution → ${xpInfo.nextStage}`
                      : "Final Form: MechaCore"}
                  </span>
                  <span className="font-mono text-slate-400">
                    {xpInfo.nextStage
                      ? `${xpInfo.remaining} XP left`
                      : "MAX STAGE"}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-950">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-500"
                    style={{ width: `${xpInfo.percent}%` }}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: AI Companion Chat + Switchable Knowledge Tabs */}
          <div className="space-y-6 lg:col-span-7">
            {/* Live Gemini AI Companion Chat */}
            <section className="flex h-[430px] flex-col rounded-2xl border border-cyan-500/20 bg-slate-900/75 p-5 backdrop-blur-xl">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-cyan-300" />
                  <h2 className="font-mono text-xs tracking-wider text-slate-200 uppercase">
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
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition ${
                      isListening
                        ? "border-rose-400/50 bg-rose-500/15 text-rose-200"
                        : "border-slate-700 bg-slate-950/80 text-slate-300 hover:border-cyan-400/40"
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
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition ${
                      ttsEnabled
                        ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                        : "border-slate-700 bg-slate-950/80 text-slate-300 hover:border-cyan-400/40"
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
                <p className="mb-2 rounded-lg border border-amber-500/30 bg-amber-950/40 px-3 py-1.5 text-xs text-amber-200">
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
                          ? "bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 text-cyan-50 ring-1 ring-cyan-400/30"
                          : "border border-slate-800 bg-slate-950/85 text-slate-200"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {chatSending && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-950/85 px-4 py-2.5 text-xs text-cyan-300">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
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
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950/85 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={chatSending || !chatInput.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </section>

            {/* Switchable Tabs */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 backdrop-blur-xl">
              <div
                role="tablist"
                aria-label="Companion insights"
                className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 p-1 sm:grid-cols-5"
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
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                        selected
                          ? "bg-cyan-500/20 text-cyan-200 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.4)]"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeTab === "dna" && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Adaptive neural traits shaped by care actions</span>
                    <span className="font-mono text-cyan-300 uppercase">
                      Dominant: {dominantTrait}
                    </span>
                  </div>
                  {TRAIT_META.map((trait) => {
                    const value = dna[trait.key];
                    const isDominant = dominantTrait === trait.key;
                    return (
                      <div key={trait.key}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-200">
                            {trait.label}{" "}
                            {isDominant && (
                              <span className="ml-1 rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                                PRIMARY
                              </span>
                            )}
                          </span>
                          <span className="font-mono text-slate-300">
                            {value}/100
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-950">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${trait.barClass}`}
                            style={{ width: `${value}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === "memories" && (
                <div className="space-y-4">
                  {/* Time Capsule Summary Card */}
                  <div className="rounded-xl border border-cyan-500/25 bg-gradient-to-br from-slate-950/90 via-slate-900/90 to-indigo-950/50 p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                        <h3 className="font-mono text-xs font-semibold tracking-wider text-cyan-200 uppercase">
                          Time Capsule
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-pink-400/35 bg-pink-500/15 px-2.5 py-0.5 font-mono text-[11px] text-pink-200">
                        <HeartHandshake className="h-3 w-3" aria-hidden="true" />
                        <span>{relationship.level}</span>
                      </span>
                    </div>

                    <div className="mb-3">
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span className="text-slate-300">
                          Relationship Progression
                        </span>
                        <span className="font-mono text-pink-200">
                          {relationship.nextThreshold === null
                            ? "MAX BOND"
                            : `${relationship.progressPercent}% to next milestone`}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-950">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 transition-all duration-500"
                          style={{ width: `${relationship.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <div className="rounded-lg border border-slate-800/90 bg-slate-950/75 p-2.5">
                        <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                          Dominant DNA
                        </p>
                        <p className="mt-1 text-xs font-medium text-cyan-200">
                          {topTraits
                            .map((t) => `${t.trait} ${t.score}`)
                            .join(" • ")}
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-800/90 bg-slate-950/75 p-2.5">
                        <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                          Total Memories
                        </p>
                        <p className="mt-1 font-mono text-xs font-semibold text-white">
                          {memories.length} / 25
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-800/90 bg-slate-950/75 p-2.5">
                        <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                          Offline Adventures
                        </p>
                        <p className="mt-1 truncate text-xs font-medium text-emerald-300">
                          {adventures.length > 0
                            ? `${adventures.length} • ${adventures[0].title}`
                            : "0 logged yet"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                    {memories.length === 0 ? (
                      <p className="py-6 text-center text-sm text-slate-400">
                        No memories logged yet. Interact with {pet.name} to
                        create your first milestone!
                      </p>
                    ) : (
                      memories.map((memory) => (
                        <div
                          key={memory.id}
                          className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5"
                        >
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-white">
                              {memory.title}
                            </span>
                            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300 uppercase">
                              {memory.type}
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-slate-300">
                            {memory.summary}
                          </p>
                          <p className="mt-1.5 font-mono text-[10px] text-slate-500">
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
                    <p className="py-6 text-center text-sm text-slate-400">
                      When you return after at least 2 minutes away,{" "}
                      {pet.name}&apos;s solo room adventures will appear here.
                    </p>
                  ) : (
                    adventures.map((adv) => (
                      <div
                        key={adv.id}
                        className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5"
                      >
                        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-white">
                            {adv.title}
                          </span>
                          <span className="font-mono text-[11px] text-cyan-300">
                            {adv.elapsedMinutes}m away • +{adv.xpEarned} XP
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-300">
                          {adv.summary}
                        </p>
                        <p className="mt-1.5 font-mono text-[10px] text-slate-500">
                          Trait: {adv.dominantTrait} •{" "}
                          {formatTimestamp(adv.timestamp)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "customize" && (
                <form onSubmit={handleSaveCustomization} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span>
                      Live preview updates on the Living Room stage.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftName(pet.name);
                        setDraftCustomization(
                          normalizeCustomization(pet.customization)
                        );
                        setCustomError(null);
                        setCustomNotice(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/80 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400/40"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                  </div>

                  {customError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-950/45 px-3 py-2 text-xs text-rose-200"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                      <span>{customError}</span>
                    </div>
                  )}

                  {customNotice && (
                    <div
                      role="status"
                      className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-200"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{customNotice}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="customize-name"
                      className="mb-1.5 block font-mono text-[11px] tracking-wider text-slate-300 uppercase"
                    >
                      Companion Name (1–24 chars)
                    </label>
                    <input
                      id="customize-name"
                      type="text"
                      maxLength={24}
                      value={draftName}
                      onChange={(e) => {
                        setDraftName(e.target.value);
                        setCustomNotice(null);
                      }}
                      disabled={savingCustom}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950/85 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 focus:outline-none"
                    />
                  </div>

                  <div>
                    <p className="mb-1.5 font-mono text-[11px] tracking-wider text-slate-300 uppercase">
                      Chassis Finish
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {CHASSIS_OPTIONS.map((opt) => {
                        const selected = draftCustomization.chassis === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setDraftCustomization((prev) => ({
                                ...prev,
                                chassis: opt.id,
                              }));
                              setCustomNotice(null);
                            }}
                            className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs transition ${
                              selected
                                ? "border-cyan-400/60 bg-cyan-500/15 text-white"
                                : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600"
                            }`}
                          >
                            <span
                              className={`h-3 w-3 shrink-0 rounded-full ${opt.swatch}`}
                            />
                            <span className="truncate">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 font-mono text-[11px] tracking-wider text-slate-300 uppercase">
                      Visor Optics
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {VISOR_OPTIONS.map((opt) => {
                        const selected = draftCustomization.visor === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setDraftCustomization((prev) => ({
                                ...prev,
                                visor: opt.id,
                              }));
                              setCustomNotice(null);
                            }}
                            className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                              selected
                                ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200"
                                : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 font-mono text-[11px] tracking-wider text-slate-300 uppercase">
                      Head Gear
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {ACCESSORY_OPTIONS.map((opt) => {
                        const selected =
                          draftCustomization.accessory === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setDraftCustomization((prev) => ({
                                ...prev,
                                accessory: opt.id,
                              }));
                              setCustomNotice(null);
                            }}
                            className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                              selected
                                ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200"
                                : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingCustom}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
                  >
                    {savingCustom ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Saving Look...</span>
                      </>
                    ) : (
                      <>
                        <Palette className="h-4 w-4" />
                        <span>Save Look</span>
                      </>
                    )}
                  </button>
                </form>
              )}

              {activeTab === "leaderboard" && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      Top 10 happiest &amp; highest-XP public companions
                    </span>
                    <button
                      type="button"
                      onClick={fetchLeaderboard}
                      disabled={leaderboardLoading}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/80 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400/40"
                    >
                      <RefreshCw
                        className={`h-3 w-3 ${leaderboardLoading ? "animate-spin" : ""}`}
                      />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {leaderboard.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-400">
                      Leaderboard has no public companions yet.
                    </p>
                  ) : (
                    <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                      {leaderboard.map((entry) => (
                        <div
                          key={entry.id}
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                            entry.id === pet.id
                              ? "border-cyan-400/45 bg-cyan-500/10"
                              : "border-slate-800 bg-slate-950/75"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 font-mono text-xs font-bold text-cyan-300">
                              #{entry.rank}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-white">
                                {entry.name}{" "}
                                {entry.id === pet.id && (
                                  <span className="ml-1 font-mono text-[10px] text-cyan-300">
                                    (YOU)
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {entry.stage} • {entry.dominantTrait}
                              </p>
                            </div>
                          </div>
                          <div className="text-right font-mono text-xs">
                            <p className="text-emerald-300">
                              {entry.mood}% Mood
                            </p>
                            <p className="text-[11px] text-slate-400">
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
