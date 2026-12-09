"use client";

import { useId } from "react";
import type {
  CareAction,
  EvolutionStage,
  PetEmotion,
} from "@/lib/petLogic";

export interface RobotPetProps {
  stage: EvolutionStage;
  emotion: PetEmotion;
  activeAction?: CareAction | null;
  isTalking?: boolean;
  name?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES: Record<NonNullable<RobotPetProps["size"]>, string> = {
  sm: "h-36 w-36",
  md: "h-48 w-48 sm:h-56 sm:w-56",
  lg: "h-60 w-60 sm:h-68 sm:w-68",
};

interface EmotionPalette {
  accent: string;
  glow: string;
  visorText: string;
  label: string;
}

const EMOTION_PALETTES: Record<PetEmotion, EmotionPalette> = {
  happy: {
    accent: "#22d3ee",
    glow: "rgba(34, 211, 238, 0.38)",
    visorText: "#67e8f9",
    label: "Optimal & Happy",
  },
  hungry: {
    accent: "#fbbf24",
    glow: "rgba(251, 191, 36, 0.35)",
    visorText: "#fde68a",
    label: "Low Fuel",
  },
  tired: {
    accent: "#a78bfa",
    glow: "rgba(167, 139, 250, 0.35)",
    visorText: "#ddd6fe",
    label: "Low Battery",
  },
  sad: {
    accent: "#60a5fa",
    glow: "rgba(96, 165, 250, 0.35)",
    visorText: "#bfdbfe",
    label: "Missing You",
  },
  critical: {
    accent: "#fb7185",
    glow: "rgba(251, 113, 133, 0.48)",
    visorText: "#fecdd3",
    label: "Critical Telemetry",
  },
};

function getMotionClass(
  emotion: PetEmotion,
  activeAction?: CareAction | null,
  isTalking?: boolean
): string {
  if (isTalking) {
    return "animate-pet-talk";
  }
  if (activeAction === "play" || activeAction === "explore") {
    return "animate-pet-bounce";
  }
  if (activeAction === "sleep") {
    return "animate-pet-droop";
  }
  if (emotion === "critical") {
    return "animate-pet-shiver";
  }
  if (emotion === "tired" || emotion === "sad") {
    return "animate-pet-droop";
  }
  if (emotion === "happy") {
    return "animate-pet-float";
  }
  return "animate-pet-float";
}

export function RobotPet({
  stage,
  emotion,
  activeAction = null,
  isTalking = false,
  name = "TomoGPTchi",
  size = "lg",
}: RobotPetProps) {
  const uid = useId().replace(/:/g, "");
  const palette = EMOTION_PALETTES[emotion];
  const isSleeping = activeAction === "sleep";
  const accentColor =
    activeAction === "charge"
      ? "#fde047"
      : activeAction === "comfort"
        ? "#f472b6"
        : palette.accent;
  const motionClass = getMotionClass(emotion, activeAction, isTalking);

  const shellGradId = `shell-${uid}`;
  const visorGradId = `visor-${uid}`;
  const coreGradId = `core-${uid}`;
  const glowGradId = `glow-${uid}`;

  const isSparkOrHigher = stage === "SparkBot" || stage === "MechaCore";
  const isMechaCore = stage === "MechaCore";

  return (
    <div
      className={`relative flex items-center justify-center select-none ${SIZE_CLASSES[size]}`}
      role="img"
      aria-label={`${name}, a ${stage} robot pet currently feeling ${palette.label}`}
    >
      {/* Ambient aura behind robot */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full blur-2xl transition-colors duration-500"
        style={{ background: palette.glow }}
      />

      <svg
        viewBox="0 0 260 260"
        className={`relative h-full w-full overflow-visible drop-shadow-[0_14px_26px_rgba(2,6,23,0.75)] ${motionClass}`}
      >
        <defs>
          <linearGradient id={shellGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          <linearGradient id={visorGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#070d1d" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>

          <radialGradient id={coreGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor={accentColor} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.45" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground / hover shadow */}
        <ellipse
          cx="130"
          cy="236"
          rx={isMechaCore ? 64 : isSparkOrHigher ? 54 : 44}
          ry="10"
          fill="rgba(2, 6, 23, 0.72)"
        />
        <ellipse
          cx="130"
          cy="235"
          rx={isMechaCore ? 48 : 34}
          ry="5"
          fill={accentColor}
          opacity="0.24"
        />

        {/* MechaCore dorsal energy wings */}
        {isMechaCore && (
          <g aria-hidden="true">
            <path
              d="M72 132 L26 98 L34 148 L68 158 Z"
              fill="#0f172a"
              stroke={accentColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M66 136 L38 114 L42 142 Z"
              fill={accentColor}
              opacity="0.28"
            />
            <path
              d="M188 132 L234 98 L226 148 L192 158 Z"
              fill="#0f172a"
              stroke={accentColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M194 136 L222 114 L218 142 Z"
              fill={accentColor}
              opacity="0.28"
            />
          </g>
        )}

        {/* SparkBot & MechaCore hover thruster ring */}
        {isSparkOrHigher && (
          <g aria-hidden="true">
            <ellipse
              cx="130"
              cy="214"
              rx={isMechaCore ? 48 : 40}
              ry="9"
              fill="none"
              stroke={accentColor}
              strokeWidth="2"
              strokeDasharray={isMechaCore ? "10 5" : "6 4"}
              opacity="0.7"
            />
            <ellipse
              cx="130"
              cy="214"
              rx="22"
              ry="5"
              fill={accentColor}
              opacity="0.35"
            />
          </g>
        )}

        {/* Hatchling magnetic hover-feet */}
        {!isSparkOrHigher && (
          <g aria-hidden="true">
            <rect
              x="92"
              y="196"
              width="24"
              height="14"
              rx="7"
              fill="#1e293b"
              stroke={accentColor}
              strokeWidth="1.5"
            />
            <rect
              x="144"
              y="196"
              width="24"
              height="14"
              rx="7"
              fill="#1e293b"
              stroke={accentColor}
              strokeWidth="1.5"
            />
          </g>
        )}

        {/* Antennas */}
        {!isSparkOrHigher ? (
          <g aria-hidden="true">
            <line
              x1="130"
              y1="62"
              x2="130"
              y2="36"
              stroke="#94a3b8"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle
              cx="130"
              cy="30"
              r="9"
              fill={accentColor}
              className="animate-antenna-pulse"
            />
            <circle cx="130" cy="30" r="4" fill="#ffffff" opacity="0.85" />
          </g>
        ) : (
          <g aria-hidden="true">
            {/* Twin articulated antennas */}
            <line
              x1="92"
              y1="66"
              x2="76"
              y2="34"
              stroke="#94a3b8"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line
              x1="168"
              y1="66"
              x2="184"
              y2="34"
              stroke="#94a3b8"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle
              cx="74"
              cy="30"
              r="7.5"
              fill={accentColor}
              className="animate-antenna-pulse"
            />
            <circle
              cx="186"
              cy="30"
              r="7.5"
              fill={accentColor}
              className="animate-antenna-pulse"
            />
            {isMechaCore && (
              <>
                <polygon
                  points="130,22 142,46 118,46"
                  fill="#0f172a"
                  stroke={accentColor}
                  strokeWidth="2.5"
                />
                <circle
                  cx="130"
                  cy="38"
                  r="4.5"
                  fill={accentColor}
                  className="animate-antenna-pulse"
                />
              </>
            )}
          </g>
        )}

        {/* SparkBot & MechaCore ear pods & floating manipulators */}
        {isSparkOrHigher && (
          <g aria-hidden="true">
            <rect
              x="54"
              y="92"
              width="14"
              height="34"
              rx="7"
              fill="#1e293b"
              stroke={accentColor}
              strokeWidth="2"
            />
            <rect
              x="192"
              y="92"
              width="14"
              height="34"
              rx="7"
              fill="#1e293b"
              stroke={accentColor}
              strokeWidth="2"
            />
            {/* Left & right floating hands */}
            <rect
              x="44"
              y="148"
              width="20"
              height="32"
              rx="10"
              fill={`url(#${shellGradId})`}
              stroke={accentColor}
              strokeWidth="2"
            />
            <rect
              x="196"
              y="148"
              width="20"
              height="32"
              rx="10"
              fill={`url(#${shellGradId})`}
              stroke={accentColor}
              strokeWidth="2"
            />
          </g>
        )}

        {/* Main Chassis */}
        {!isSparkOrHigher ? (
          /* Hatchling compact pod body */
          <g>
            <rect
              x="70"
              y="62"
              width="120"
              height="136"
              rx="48"
              fill={`url(#${shellGradId})`}
              stroke={accentColor}
              strokeWidth="2.5"
            />
            {/* Top specular accent */}
            <path
              d="M94 74 Q130 64 166 74"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Small chest indicator */}
            <circle cx="130" cy="172" r="8" fill="#0f172a" stroke="#475569" strokeWidth="2" />
            <circle cx="130" cy="172" r="4" fill={accentColor} />
          </g>
        ) : (
          /* SparkBot & MechaCore head + armored torso */
          <g>
            {/* Torso */}
            <rect
              x="76"
              y="144"
              width="108"
              height="62"
              rx="22"
              fill={`url(#${shellGradId})`}
              stroke={accentColor}
              strokeWidth="2.5"
            />
            {/* Shoulder armor plates on MechaCore */}
            {isMechaCore && (
              <>
                <path
                  d="M66 148 L88 138 L88 164 L64 162 Z"
                  fill="#1e293b"
                  stroke={accentColor}
                  strokeWidth="2"
                />
                <path
                  d="M194 148 L172 138 L172 164 L196 162 Z"
                  fill="#1e293b"
                  stroke={accentColor}
                  strokeWidth="2"
                />
              </>
            )}
            {/* Chest Arc Core */}
            <circle
              cx="130"
              cy="175"
              r={isMechaCore ? 17 : 13}
              fill="#020617"
              stroke={accentColor}
              strokeWidth="2.5"
            />
            <circle
              cx="130"
              cy="175"
              r={isMechaCore ? 11 : 7.5}
              fill={`url(#${coreGradId})`}
            />
            {isMechaCore && (
              <circle
                cx="130"
                cy="175"
                r="21"
                fill="none"
                stroke={accentColor}
                strokeWidth="1.2"
                strokeDasharray="4 4"
                opacity="0.7"
              />
            )}

            {/* Head shell */}
            <rect
              x="66"
              y="56"
              width="128"
              height="92"
              rx="32"
              fill={`url(#${shellGradId})`}
              stroke={accentColor}
              strokeWidth="2.5"
            />
          </g>
        )}

        {/* Visor Display Screen */}
        <rect
          x={isSparkOrHigher ? 80 : 84}
          y={isSparkOrHigher ? 72 : 80}
          width={isSparkOrHigher ? 100 : 92}
          height={isSparkOrHigher ? 60 : 66}
          rx="20"
          fill={`url(#${visorGradId})`}
          stroke={accentColor}
          strokeWidth="2"
        />

        {/* Subtle visor scanline highlight */}
        <path
          d={
            isSparkOrHigher
              ? "M92 80 H168"
              : "M96 88 H164"
          }
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Facial Expressions inside Visor */}
        {isSleeping ? (
          <g stroke={palette.visorText} strokeWidth="3.5" strokeLinecap="round" fill="none">
            <path d="M98 106 Q108 114 118 106" />
            <path d="M142 106 Q152 114 162 106" />
            <line x1="124" y1="120" x2="136" y2="120" strokeWidth="2.5" />
          </g>
        ) : emotion === "happy" ? (
          <g>
            {/* Bright happy curved eyes */}
            <path
              d="M98 106 Q108 94 118 106"
              fill="none"
              stroke={palette.visorText}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M142 106 Q152 94 162 106"
              fill="none"
              stroke={palette.visorText}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {/* Rosy cyber cheeks */}
            <circle cx="96" cy="116" r="4" fill="#f472b6" opacity="0.55" />
            <circle cx="164" cy="116" r="4" fill="#f472b6" opacity="0.55" />
          </g>
        ) : emotion === "hungry" ? (
          <g>
            {/* Wide pleading eyes */}
            <circle cx="108" cy="104" r="7.5" fill={palette.visorText} />
            <circle cx="152" cy="104" r="7.5" fill={palette.visorText} />
            <circle cx="110" cy="101" r="2.5" fill="#020617" />
            <circle cx="154" cy="101" r="2.5" fill="#020617" />
          </g>
        ) : emotion === "tired" ? (
          <g>
            {/* Half-lidded sleepy optics */}
            <rect x="98" y="102" width="20" height="6" rx="3" fill={palette.visorText} />
            <rect x="142" y="102" width="20" height="6" rx="3" fill={palette.visorText} />
          </g>
        ) : emotion === "sad" ? (
          <g stroke={palette.visorText} strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M98 108 L116 100" />
            <path d="M162 108 L144 100" />
            <circle cx="108" cy="112" r="3" fill={palette.visorText} stroke="none" />
            <circle cx="152" cy="112" r="3" fill={palette.visorText} stroke="none" />
          </g>
        ) : (
          /* Critical X-eyes alert */
          <g stroke={palette.visorText} strokeWidth="4" strokeLinecap="round">
            <line x1="100" y1="98" x2="116" y2="112" />
            <line x1="116" y1="98" x2="100" y2="112" />
            <line x1="144" y1="98" x2="160" y2="112" />
            <line x1="160" y1="98" x2="144" y2="112" />
          </g>
        )}

        {/* Mouth / Voice Equalizer */}
        {!isSleeping &&
          (isTalking ? (
            <g fill={accentColor}>
              <rect x="114" y="118" width="4" height="10" rx="2" className="animate-eq-bar" />
              <rect
                x="121"
                y="115"
                width="4"
                height="15"
                rx="2"
                className="animate-eq-bar"
                style={{ animationDelay: "0.1s" }}
              />
              <rect
                x="128"
                y="113"
                width="4"
                height="18"
                rx="2"
                className="animate-eq-bar"
                style={{ animationDelay: "0.2s" }}
              />
              <rect
                x="135"
                y="115"
                width="4"
                height="15"
                rx="2"
                className="animate-eq-bar"
                style={{ animationDelay: "0.3s" }}
              />
              <rect
                x="142"
                y="118"
                width="4"
                height="10"
                rx="2"
                className="animate-eq-bar"
                style={{ animationDelay: "0.15s" }}
              />
            </g>
          ) : emotion === "happy" ? (
            <path
              d="M118 118 Q130 128 142 118"
              fill="none"
              stroke={palette.visorText}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          ) : emotion === "hungry" ? (
            <ellipse
              cx="130"
              cy="122"
              rx="7"
              ry="5"
              fill="none"
              stroke={palette.visorText}
              strokeWidth="3"
            />
          ) : emotion === "tired" ? (
            <line
              x1="122"
              y1="121"
              x2="138"
              y2="121"
              stroke={palette.visorText}
              strokeWidth="3"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M118 125 Q130 116 142 125"
              fill="none"
              stroke={palette.visorText}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          ))}

        {/* Active Care Overlays */}
        {activeAction === "sleep" && (
          <g fill="#c4b5fd" fontFamily="monospace" fontWeight="bold">
            <text x="190" y="64" fontSize="16" opacity="0.9">
              Z
            </text>
            <text x="204" y="48" fontSize="13" opacity="0.7">
              z
            </text>
            <text x="214" y="34" fontSize="10" opacity="0.5">
              z
            </text>
          </g>
        )}

        {activeAction === "charge" && (
          <polygon
            points="214,62 200,86 211,86 204,108 224,80 212,80"
            fill="#fde047"
            stroke="#fef08a"
            strokeWidth="1.5"
          />
        )}

        {activeAction === "comfort" && (
          <g fill="#f472b6">
            <path d="M52 72 C52 67 45 64 42 69 C39 64 32 67 32 72 C32 78 42 84 42 84 C42 84 52 78 52 72 Z" />
            <path
              d="M222 86 C222 82 216 80 214 84 C212 80 206 82 206 86 C206 91 214 96 214 96 C214 96 222 91 222 86 Z"
              opacity="0.85"
            />
          </g>
        )}

        {activeAction === "feed" && (
          <g fill="#34d399">
            <circle cx="46" cy="86" r="5" opacity="0.9" />
            <circle cx="212" cy="76" r="6" opacity="0.85" />
            <circle cx="204" cy="100" r="3.5" opacity="0.7" />
          </g>
        )}

        {activeAction === "play" && (
          <g fill="#38bdf8">
            <polygon points="44,62 47,69 54,70 49,75 50,82 44,78 38,82 39,75 34,70 41,69" />
            <polygon points="214,68 216,74 222,75 218,79 219,85 214,82 209,85 210,79 206,75 212,74" />
          </g>
        )}

        {activeAction === "explore" && (
          <g fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round">
            <path d="M198 62 A18 18 0 0 1 216 80" opacity="0.9" />
            <path d="M204 52 A28 28 0 0 1 226 74" opacity="0.55" />
          </g>
        )}
      </svg>
    </div>
  );
}
