"use client";

import type { EmotionalWeather } from "@/lib/petLogic";

interface WeatherBackdropProps {
  weather: EmotionalWeather;
}

const RAIN_DROPS = [
  { left: "6%", delay: "0s", duration: "1.35s", opacity: 0.45 },
  { left: "14%", delay: "0.4s", duration: "1.15s", opacity: 0.35 },
  { left: "22%", delay: "0.8s", duration: "1.25s", opacity: 0.48 },
  { left: "31%", delay: "0.2s", duration: "1.1s", opacity: 0.38 },
  { left: "40%", delay: "0.65s", duration: "1.4s", opacity: 0.42 },
  { left: "49%", delay: "0.1s", duration: "1.2s", opacity: 0.5 },
  { left: "58%", delay: "0.75s", duration: "1.3s", opacity: 0.36 },
  { left: "67%", delay: "0.35s", duration: "1.18s", opacity: 0.46 },
  { left: "76%", delay: "0.9s", duration: "1.32s", opacity: 0.4 },
  { left: "84%", delay: "0.5s", duration: "1.12s", opacity: 0.44 },
  { left: "92%", delay: "0.15s", duration: "1.28s", opacity: 0.38 },
];

const STARS = [
  { top: "10%", left: "12%", size: 5, delay: "0s" },
  { top: "18%", left: "28%", size: 4, delay: "0.6s" },
  { top: "14%", left: "46%", size: 6, delay: "1.1s" },
  { top: "22%", left: "68%", size: 4, delay: "0.3s" },
  { top: "11%", left: "84%", size: 5, delay: "0.9s" },
  { top: "32%", left: "18%", size: 4, delay: "1.4s" },
  { top: "36%", left: "79%", size: 5, delay: "0.5s" },
  { top: "44%", left: "9%", size: 4, delay: "1.7s" },
  { top: "42%", left: "91%", size: 4, delay: "0.8s" },
  { top: "27%", left: "56%", size: 3, delay: "1.3s" },
];

const BOKEH_ORBS = [
  { top: "16%", left: "14%", size: 96, color: "bg-teal-200/35" },
  { top: "24%", left: "76%", size: 112, color: "bg-amber-200/35" },
  { top: "58%", left: "20%", size: 80, color: "bg-rose-200/25" },
  { top: "62%", left: "80%", size: 90, color: "bg-sky-200/30" },
];

export function WeatherBackdrop({ weather }: WeatherBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl transition-colors duration-700"
    >
      {/* Subtle creamy studio grid */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(168, 150, 128, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(168, 150, 128, 0.08) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {weather === "sunny" && (
        <>
          <div className="absolute -top-28 right-8 h-96 w-96 rounded-full bg-amber-300/35 blur-3xl" />
          <div className="absolute top-12 left-1/4 h-72 w-72 rounded-full bg-yellow-200/40 blur-3xl" />
          <div
            className="absolute inset-0 opacity-45"
            style={{
              background:
                "linear-gradient(125deg, rgba(254, 243, 199, 0.55) 0%, rgba(255, 251, 235, 0.15) 45%, transparent 75%)",
            }}
          />
        </>
      )}

      {weather === "rainy" && (
        <>
          <div className="absolute inset-0 bg-sky-100/45" />
          <div className="absolute -top-20 left-1/3 h-72 w-96 rounded-full bg-sky-200/45 blur-3xl" />
          {RAIN_DROPS.map((drop, index) => (
            <div
              key={index}
              className="animate-rain-fall absolute -top-8 w-[2px] h-10 rounded-full bg-gradient-to-b from-sky-300/0 via-sky-500/45 to-sky-600/70"
              style={{
                left: drop.left,
                animationDelay: drop.delay,
                animationDuration: drop.duration,
                opacity: drop.opacity,
              }}
            />
          ))}
        </>
      )}

      {weather === "stormy" && (
        <>
          <div className="absolute inset-0 bg-slate-300/35" />
          <div className="absolute -top-24 left-1/4 h-80 w-96 rounded-full bg-indigo-200/45 blur-3xl" />
          <div className="absolute top-10 right-1/4 h-64 w-64 rounded-full bg-rose-200/30 blur-3xl" />
          <div className="animate-lightning-flash absolute inset-0 bg-amber-100/45" />
          {RAIN_DROPS.map((drop, index) => (
            <div
              key={index}
              className="animate-rain-fall absolute -top-8 w-[2px] h-12 rounded-full bg-gradient-to-b from-indigo-300/0 via-indigo-500/45 to-slate-600/65"
              style={{
                left: drop.left,
                animationDelay: drop.delay,
                animationDuration: "0.95s",
                opacity: drop.opacity,
              }}
            />
          ))}
        </>
      )}

      {weather === "starry" && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 15%, rgba(199, 210, 254, 0.45), rgba(244, 237, 226, 0.35) 60%, transparent 100%)",
            }}
          />
          <div className="absolute -top-20 right-1/4 h-72 w-72 rounded-full bg-violet-200/45 blur-3xl" />
          {STARS.map((star, index) => (
            <div
              key={index}
              className="animate-star-twinkle absolute rounded-full bg-indigo-500/65 shadow-[0_0_10px_rgba(99,102,241,0.45)]"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: star.delay,
              }}
            />
          ))}
        </>
      )}

      {weather === "calm" && (
        <>
          <div className="absolute -top-24 left-1/3 h-80 w-80 rounded-full bg-teal-200/30 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" />
          {BOKEH_ORBS.map((orb, index) => (
            <div
              key={index}
              className={`absolute rounded-full blur-2xl ${orb.color}`}
              style={{
                top: orb.top,
                left: orb.left,
                width: `${orb.size}px`,
                height: `${orb.size}px`,
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}

export default WeatherBackdrop;
