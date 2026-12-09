"use client";

import type { EmotionalWeather } from "@/lib/petLogic";

interface WeatherBackdropProps {
  weather: EmotionalWeather;
}

const RAIN_DROPS = [
  { left: "8%", delay: "0s", duration: "1.1s" },
  { left: "16%", delay: "0.4s", duration: "1.3s" },
  { left: "25%", delay: "0.2s", duration: "1.0s" },
  { left: "34%", delay: "0.7s", duration: "1.2s" },
  { left: "44%", delay: "0.1s", duration: "1.4s" },
  { left: "53%", delay: "0.6s", duration: "1.1s" },
  { left: "63%", delay: "0.3s", duration: "1.25s" },
  { left: "72%", delay: "0.8s", duration: "1.05s" },
  { left: "82%", delay: "0.25s", duration: "1.35s" },
  { left: "91%", delay: "0.55s", duration: "1.15s" },
] as const;

const STARS = [
  { top: "12%", left: "14%", delay: "0s", size: "h-1 w-1" },
  { top: "20%", left: "28%", delay: "0.6s", size: "h-1.5 w-1.5" },
  { top: "10%", left: "48%", delay: "1.1s", size: "h-1 w-1" },
  { top: "24%", left: "68%", delay: "0.3s", size: "h-1.5 w-1.5" },
  { top: "14%", left: "84%", delay: "0.9s", size: "h-1 w-1" },
  { top: "36%", left: "18%", delay: "1.4s", size: "h-1 w-1" },
  { top: "32%", left: "78%", delay: "0.5s", size: "h-1.5 w-1.5" },
  { top: "44%", left: "90%", delay: "1.2s", size: "h-1 w-1" },
] as const;

export function WeatherBackdrop({ weather }: WeatherBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl transition-all duration-700"
    >
      {/* Base grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:36px_36px]" />

      {weather === "sunny" && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-amber-500/15 via-cyan-500/10 to-slate-950/70" />
          <div className="absolute -top-16 -right-12 h-56 w-56 rounded-full bg-amber-400/20 blur-3xl" />
          <div className="absolute top-6 right-8 h-14 w-14 rounded-full border border-amber-300/40 bg-amber-300/20 shadow-[0_0_40px_rgba(251,191,36,0.45)]" />
        </>
      )}

      {weather === "rainy" && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-sky-900/35 via-indigo-950/35 to-slate-950/80" />
          {RAIN_DROPS.map((drop) => (
            <span
              key={drop.left}
              className="animate-rain-fall absolute top-0 h-10 w-px bg-gradient-to-b from-transparent via-sky-300/70 to-transparent"
              style={{
                left: drop.left,
                animationDelay: drop.delay,
                animationDuration: drop.duration,
              }}
            />
          ))}
        </>
      )}

      {weather === "stormy" && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-rose-950/50 via-purple-950/45 to-slate-950/85" />
          <div className="animate-lightning-flash absolute inset-0 bg-rose-200/30" />
          {RAIN_DROPS.map((drop) => (
            <span
              key={drop.left}
              className="animate-rain-fall absolute top-0 h-14 w-0.5 bg-gradient-to-b from-transparent via-rose-300/60 to-transparent"
              style={{
                left: drop.left,
                animationDelay: drop.delay,
                animationDuration: "0.8s",
              }}
            />
          ))}
        </>
      )}

      {weather === "starry" && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/60 via-slate-950/50 to-slate-950/90" />
          <div className="absolute top-6 right-10 h-10 w-10 rounded-full bg-violet-200/20 shadow-[0_0_28px_rgba(196,181,253,0.45)]" />
          {STARS.map((star) => (
            <span
              key={`${star.top}-${star.left}`}
              className={`animate-star-twinkle absolute rounded-full bg-cyan-100 ${star.size}`}
              style={{
                top: star.top,
                left: star.left,
                animationDelay: star.delay,
              }}
            />
          ))}
        </>
      )}

      {weather === "calm" && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-teal-900/25 via-cyan-950/20 to-slate-950/75" />
          <div className="absolute -top-12 left-1/4 h-48 w-64 rounded-full bg-teal-400/15 blur-3xl" />
        </>
      )}
    </div>
  );
}
