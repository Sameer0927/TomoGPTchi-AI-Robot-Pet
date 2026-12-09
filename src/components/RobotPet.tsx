"use client";

import { useId } from "react";
import type {
  CareAction,
  ChassisColor,
  EvolutionStage,
  PetAccessory,
  PetCustomization,
  PetEmotion,
  VisorStyle,
} from "@/lib/petLogic";

export interface RobotPetProps {
  stage: EvolutionStage;
  emotion: PetEmotion;
  activeAction?: CareAction | null;
  isTalking?: boolean;
  name?: string;
  size?: "sm" | "md" | "lg";
  customization?: Partial<PetCustomization>;
  showPedestal?: boolean;
}

interface ChassisPalette {
  highlight: string;
  mid: string;
  shadow: string;
  deepShadow: string;
  rim: string;
  accent: string;
  accentSoft: string;
  visorAccent: string;
  glow: string;
}

const CHASSIS_PALETTES: Record<ChassisColor, ChassisPalette> = {
  cyan: {
    highlight: "#DDF9FC",
    mid: "#6ADCF0",
    shadow: "#1FA6C2",
    deepShadow: "#11748D",
    rim: "#A5F3FC",
    accent: "#0891B2",
    accentSoft: "#CFFAFE",
    visorAccent: "#38BDF8",
    glow: "rgba(14, 165, 233, 0.24)",
  },
  emerald: {
    highlight: "#DCFAEC",
    mid: "#5CE0A8",
    shadow: "#19A874",
    deepShadow: "#0E7550",
    rim: "#A7F3D0",
    accent: "#059669",
    accentSoft: "#D1FAE5",
    visorAccent: "#34D399",
    glow: "rgba(16, 185, 129, 0.24)",
  },
  amber: {
    highlight: "#FEF3D1",
    mid: "#F9C74F",
    shadow: "#DE8D18",
    deepShadow: "#A85E07",
    rim: "#FDE68A",
    accent: "#D97706",
    accentSoft: "#FEF3C7",
    visorAccent: "#FBBF24",
    glow: "rgba(245, 158, 11, 0.26)",
  },
  violet: {
    highlight: "#EFE6FE",
    mid: "#B892FA",
    shadow: "#7C4CE0",
    deepShadow: "#5528B0",
    rim: "#DDD6FE",
    accent: "#7C3AED",
    accentSoft: "#EDE9FE",
    visorAccent: "#A78BFA",
    glow: "rgba(139, 92, 246, 0.24)",
  },
  rose: {
    highlight: "#FFE2E9",
    mid: "#FA89A5",
    shadow: "#D9466E",
    deepShadow: "#A62349",
    rim: "#FECDD3",
    accent: "#E11D48",
    accentSoft: "#FFE4E6",
    visorAccent: "#FB7185",
    glow: "rgba(244, 63, 94, 0.24)",
  },
};

const EMOTION_PALETTES: Record<
  PetEmotion,
  { eyeColor: string; label: string; badgeBg: string; dotColor: string }
> = {
  happy: {
    eyeColor: "#38F2D6",
    label: "Radiant",
    badgeBg: "bg-[#FFFDF9]/95 border-[#D6ECE7] text-[#1E1A16]",
    dotColor: "bg-teal-500",
  },
  hungry: {
    eyeColor: "#FBBF24",
    label: "Hungry",
    badgeBg: "bg-[#FFFDF9]/95 border-amber-300/90 text-[#1E1A16]",
    dotColor: "bg-amber-500",
  },
  tired: {
    eyeColor: "#93C5FD",
    label: "Sleepy",
    badgeBg: "bg-[#FFFDF9]/95 border-sky-300/90 text-[#1E1A16]",
    dotColor: "bg-sky-500",
  },
  sad: {
    eyeColor: "#C4B5FD",
    label: "Lonely",
    badgeBg: "bg-[#FFFDF9]/95 border-violet-300/90 text-[#1E1A16]",
    dotColor: "bg-violet-500",
  },
  critical: {
    eyeColor: "#FB7185",
    label: "Needs Care",
    badgeBg: "bg-rose-50/95 border-rose-300 text-rose-900",
    dotColor: "bg-rose-500",
  },
};

const SIZE_CLASSES: Record<NonNullable<RobotPetProps["size"]>, string> = {
  sm: "w-32 h-32",
  md: "w-56 h-56 sm:w-64 sm:h-64",
  lg: "w-64 h-64 sm:w-72 sm:h-72",
};

function getBodyAnimationClass(
  emotion: PetEmotion,
  activeAction?: CareAction | null,
  isTalking?: boolean
): string {
  if (activeAction === "play" || activeAction === "explore") {
    return "animate-pet-bounce";
  }
  if (isTalking) {
    return "animate-pet-talk";
  }
  switch (emotion) {
    case "critical":
      return "animate-pet-shiver";
    case "tired":
    case "sad":
      return "animate-pet-droop";
    default:
      return "animate-pet-float";
  }
}

export function RobotPet({
  stage,
  emotion,
  activeAction = null,
  isTalking = false,
  name,
  size = "lg",
  customization,
  showPedestal = false,
}: RobotPetProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, "");

  const chassisColor: ChassisColor = customization?.chassis ?? "cyan";
  const visorStyle: VisorStyle = customization?.visor ?? "standard";
  const accessory: PetAccessory = customization?.accessory ?? "antenna";

  const chassis = CHASSIS_PALETTES[chassisColor];
  const emo = EMOTION_PALETTES[emotion];
  const bodyAnim = getBodyAnimationClass(emotion, activeAction, isTalking);
  const eyeColor =
    emotion === "critical"
      ? "#FB7185"
      : emotion === "happy" && visorStyle === "pixel-heart"
        ? "#FB7185"
        : emo.eyeColor;

  const isSparkOrMecha = stage === "SparkBot" || stage === "MechaCore";
  const isMechaCore = stage === "MechaCore";

  const shellGradId = `${uid}-shell`;
  const shellSideGradId = `${uid}-shell-side`;
  const shellCreamId = `${uid}-ceramic-cream`;
  const visorGradId = `${uid}-visor-glass`;
  const visorSheenId = `${uid}-visor-sheen`;
  const coreGlowId = `${uid}-core-glow`;
  const goldGradId = `${uid}-gold-3d`;
  const pedestalTopId = `${uid}-pedestal-top`;
  const pedestalSideId = `${uid}-pedestal-side`;
  const petShadowId = `${uid}-pet-shadow`;

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Soft warm studio halo behind pet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full blur-2xl transition-all duration-700"
        style={{ background: chassis.glow }}
      />

      {/* 3D Clay / Marble Studio Pedestal */}
      {showPedestal && (
        <div
          aria-hidden="true"
          className="pointer-events-none relative order-2 -mt-7 flex flex-col items-center"
        >
          <svg
            viewBox="0 0 260 72"
            className={
              size === "sm"
                ? "w-28 h-8"
                : size === "md"
                  ? "w-52 h-14"
                  : "w-60 h-16"
            }
          >
            <defs>
              <linearGradient
                id={pedestalTopId}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#F5EFE4" />
                <stop offset="100%" stopColor="#E4D7C5" />
              </linearGradient>
              <linearGradient
                id={pedestalSideId}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#DFD2BF" />
                <stop offset="32%" stopColor="#F8F2E8" />
                <stop offset="72%" stopColor="#E9DEC9" />
                <stop offset="100%" stopColor="#CEBFA9" />
              </linearGradient>
            </defs>
            {/* Floor contact shadow */}
            <ellipse
              cx="130"
              cy="54"
              rx="108"
              ry="14"
              fill="rgba(62, 46, 30, 0.14)"
            />
            {/* Sculpted plinth cylinder */}
            <path
              d="M 32 30 L 32 46 C 32 58 228 58 228 46 L 228 30 Z"
              fill={`url(#${pedestalSideId})`}
              stroke="#D8CBB8"
              strokeWidth="1.2"
            />
            {/* Marble top deck */}
            <ellipse
              cx="130"
              cy="30"
              rx="98"
              ry="18"
              fill={`url(#${pedestalTopId})`}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            {/* Inner accent groove */}
            <ellipse
              cx="130"
              cy="30"
              rx="74"
              ry="12"
              fill="none"
              stroke={chassis.mid}
              strokeOpacity="0.45"
              strokeWidth="2"
            />
            {/* Pet shadow on marble deck */}
            <ellipse
              cx="130"
              cy="31"
              rx="50"
              ry="7.5"
              fill="rgba(62, 46, 30, 0.16)"
            />
          </svg>
        </div>
      )}

      {/* Active care overlay badges */}
      {activeAction === "sleep" && (
        <div className="pointer-events-none absolute -top-2 right-6 z-20 flex gap-1 text-sky-600 font-bold animate-bounce">
          <span className="text-lg drop-shadow-sm">Z</span>
          <span className="text-sm -mt-2">z</span>
          <span className="text-xs -mt-3">z</span>
        </div>
      )}
      {activeAction === "comfort" && (
        <div className="pointer-events-none absolute top-3 right-5 z-20 text-rose-500 text-xl animate-bounce drop-shadow-sm">
          ♥
        </div>
      )}
      {activeAction === "charge" && (
        <div className="pointer-events-none absolute top-2 left-5 z-20 text-amber-500 text-xl animate-pulse drop-shadow-sm">
          ⚡
        </div>
      )}
      {activeAction === "feed" && (
        <div className="pointer-events-none absolute top-3 left-5 z-20 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-700 shadow-sm animate-bounce">
          +Fuel
        </div>
      )}

      {/* Main 3D Vinyl-Toy Robot SVG */}
      <div
        className={`relative z-10 order-1 ${SIZE_CLASSES[size]} ${bodyAnim}`}
      >
        <svg
          viewBox="0 0 240 240"
          role="img"
          aria-label={`${name ?? "TomoGPTchi"} (${stage}, feeling ${emo.label})`}
          className="h-full w-full overflow-visible"
        >
          <defs>
            {/* Primary 3D matte-ceramic chassis gradient */}
            <radialGradient id={shellGradId} cx="34%" cy="24%" r="76%">
              <stop offset="0%" stopColor={chassis.highlight} />
              <stop offset="46%" stopColor={chassis.mid} />
              <stop offset="86%" stopColor={chassis.shadow} />
              <stop offset="100%" stopColor={chassis.deepShadow} />
            </radialGradient>

            {/* Secondary sculpted limb / ear gradient */}
            <linearGradient
              id={shellSideGradId}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor={chassis.highlight} />
              <stop offset="55%" stopColor={chassis.mid} />
              <stop offset="100%" stopColor={chassis.deepShadow} />
            </linearGradient>

            {/* Warm pearlescent porcelain accent shell */}
            <radialGradient id={shellCreamId} cx="32%" cy="22%" r="78%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#F5EFE5" />
              <stop offset="100%" stopColor="#DDD0BE" />
            </radialGradient>

            {/* Glossy beveled glass visor gradient */}
            <linearGradient id={visorGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#322C27" />
              <stop offset="48%" stopColor="#191613" />
              <stop offset="100%" stopColor="#0C0A09" />
            </linearGradient>

            {/* Glass reflection ribbon */}
            <linearGradient
              id={visorSheenId}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* 3D Metallic gold crown/halo gradient */}
            <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>

            {/* Chest core 3D dome glow */}
            <radialGradient id={coreGlowId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor={eyeColor} />
              <stop offset="100%" stopColor={chassis.deepShadow} />
            </radialGradient>

            {/* Warm ambient 3D studio drop shadow */}
            <filter
              id={petShadowId}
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
                floodOpacity="0.22"
              />
            </filter>
          </defs>

          {/* Ground shadow when pedestal is hidden */}
          {!showPedestal && (
            <ellipse
              cx="120"
              cy="220"
              rx={isMechaCore ? 66 : 54}
              ry="10"
              fill="rgba(62, 46, 30, 0.16)"
            />
          )}

          {/* MechaCore wing stabilizers */}
          {isMechaCore && (
            <g filter={`url(#${petShadowId})`}>
              <path
                d="M 46 116 L 14 96 L 20 138 L 48 144 Z"
                fill={`url(#${shellSideGradId})`}
                stroke={chassis.rim}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M 194 116 L 226 96 L 220 138 L 192 144 Z"
                fill={`url(#${shellSideGradId})`}
                stroke={chassis.rim}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Wing porcelain trim */}
              <path
                d="M 22 106 L 44 120 L 44 134 L 24 126 Z"
                fill={`url(#${shellCreamId})`}
                opacity="0.88"
              />
              <path
                d="M 218 106 L 196 120 L 196 134 L 216 126 Z"
                fill={`url(#${shellCreamId})`}
                opacity="0.88"
              />
            </g>
          )}

          {/* Accessory Layer (top of head) */}
          <g className="animate-antenna-pulse origin-center">
            {accessory === "antenna" && (
              <g>
                <rect
                  x="116"
                  y="32"
                  width="8"
                  height="26"
                  rx="4"
                  fill={`url(#${shellSideGradId})`}
                  stroke={chassis.rim}
                  strokeWidth="1.5"
                />
                <circle
                  cx="120"
                  cy="27"
                  r="10"
                  fill={`url(#${coreGlowId})`}
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                />
                <ellipse
                  cx="116.5"
                  cy="23.5"
                  rx="3.2"
                  ry="2"
                  fill="#FFFFFF"
                  opacity="0.85"
                />
              </g>
            )}

            {accessory === "halo" && (
              <g>
                <ellipse
                  cx="120"
                  cy="27"
                  rx="36"
                  ry="9.5"
                  fill="none"
                  stroke={`url(#${goldGradId})`}
                  strokeWidth="6"
                />
                <ellipse
                  cx="120"
                  cy="26"
                  rx="33"
                  ry="7.5"
                  fill="none"
                  stroke="#FEF9C3"
                  strokeWidth="1.8"
                  opacity="0.8"
                />
              </g>
            )}

            {accessory === "cat-ears" && (
              <g filter={`url(#${petShadowId})`}>
                <path
                  d="M 68 66 L 56 30 Q 55 24 62 27 L 94 52 Z"
                  fill={`url(#${shellGradId})`}
                  stroke={chassis.rim}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M 70 59 L 63 36 L 85 52 Z"
                  fill="#FDA4AF"
                  opacity="0.92"
                />
                <path
                  d="M 172 66 L 184 30 Q 185 24 178 27 L 146 52 Z"
                  fill={`url(#${shellGradId})`}
                  stroke={chassis.rim}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M 170 59 L 177 36 L 155 52 Z"
                  fill="#FDA4AF"
                  opacity="0.92"
                />
              </g>
            )}

            {accessory === "crown" && (
              <g filter={`url(#${petShadowId})`}>
                <path
                  d="M 88 53 L 84 26 L 104 38 L 120 20 L 136 38 L 156 26 L 152 53 Z"
                  fill={`url(#${goldGradId})`}
                  stroke="#FEF3C7"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle
                  cx="120"
                  cy="41"
                  r="4.2"
                  fill="#FB7185"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
                <circle cx="101" cy="43" r="3" fill="#38BDF8" />
                <circle cx="139" cy="43" r="3" fill="#38BDF8" />
              </g>
            )}
          </g>

          {/* Main 3D Sculpted Vinyl Robot Body */}
          <g filter={`url(#${petShadowId})`}>
            {/* Side Ear Pods (SparkBot & MechaCore) */}
            {isSparkOrMecha && (
              <>
                <rect
                  x="44"
                  y="80"
                  width="16"
                  height="38"
                  rx="8"
                  fill={`url(#${shellCreamId})`}
                  stroke={chassis.mid}
                  strokeWidth="2"
                />
                <circle cx="52" cy="99" r="4" fill={chassis.mid} />
                <rect
                  x="180"
                  y="80"
                  width="16"
                  height="38"
                  rx="8"
                  fill={`url(#${shellCreamId})`}
                  stroke={chassis.mid}
                  strokeWidth="2"
                />
                <circle cx="188" cy="99" r="4" fill={chassis.mid} />
              </>
            )}

            {/* Rounded Legs / Hover Boots */}
            {stage === "Hatchling" ? (
              <>
                <rect
                  x="86"
                  y="184"
                  width="26"
                  height="22"
                  rx="11"
                  fill={`url(#${shellSideGradId})`}
                  stroke={chassis.rim}
                  strokeWidth="2"
                />
                <rect
                  x="128"
                  y="184"
                  width="26"
                  height="22"
                  rx="11"
                  fill={`url(#${shellSideGradId})`}
                  stroke={chassis.rim}
                  strokeWidth="2"
                />
              </>
            ) : (
              <>
                <rect
                  x="80"
                  y="188"
                  width="30"
                  height="22"
                  rx="11"
                  fill={`url(#${shellCreamId})`}
                  stroke={chassis.mid}
                  strokeWidth="2"
                />
                <rect
                  x="130"
                  y="188"
                  width="30"
                  height="22"
                  rx="11"
                  fill={`url(#${shellCreamId})`}
                  stroke={chassis.mid}
                  strokeWidth="2"
                />
                {/* Hover jet glow under MechaCore */}
                {isMechaCore && (
                  <>
                    <ellipse
                      cx="95"
                      cy="213"
                      rx="10"
                      ry="3.5"
                      fill={eyeColor}
                      opacity="0.7"
                    />
                    <ellipse
                      cx="145"
                      cy="213"
                      rx="10"
                      ry="3.5"
                      fill={eyeColor}
                      opacity="0.7"
                    />
                  </>
                )}
              </>
            )}

            {/* Sculpted Arms */}
            {stage === "Hatchling" ? (
              <>
                <ellipse
                  cx="56"
                  cy="148"
                  rx="11"
                  ry="16"
                  transform="rotate(14 56 148)"
                  fill={`url(#${shellSideGradId})`}
                  stroke={chassis.rim}
                  strokeWidth="2"
                />
                <ellipse
                  cx="184"
                  cy="148"
                  rx="11"
                  ry="16"
                  transform="rotate(-14 184 148)"
                  fill={`url(#${shellSideGradId})`}
                  stroke={chassis.rim}
                  strokeWidth="2"
                />
              </>
            ) : (
              <>
                <rect
                  x="38"
                  y="132"
                  width="22"
                  height="44"
                  rx="11"
                  transform="rotate(10 49 154)"
                  fill={`url(#${shellSideGradId})`}
                  stroke={chassis.rim}
                  strokeWidth="2"
                />
                <rect
                  x="180"
                  y="132"
                  width="22"
                  height="44"
                  rx="11"
                  transform="rotate(-10 191 154)"
                  fill={`url(#${shellSideGradId})`}
                  stroke={chassis.rim}
                  strokeWidth="2"
                />
              </>
            )}

            {/* Torso / Lower Pod */}
            {stage === "Hatchling" ? (
              <rect
                x="66"
                y="128"
                width="108"
                height="66"
                rx="33"
                fill={`url(#${shellCreamId})`}
                stroke={chassis.mid}
                strokeWidth="2.5"
              />
            ) : (
              <rect
                x="62"
                y="126"
                width="116"
                height="68"
                rx="28"
                fill={`url(#${shellGradId})`}
                stroke={chassis.rim}
                strokeWidth="2.5"
              />
            )}

            {/* Chest Porcelain Belly Plate + 3D Power Core */}
            {isSparkOrMecha && (
              <rect
                x="78"
                y="138"
                width="84"
                height="44"
                rx="18"
                fill={`url(#${shellCreamId})`}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            )}
            <circle
              cx="120"
              cy={stage === "Hatchling" ? 160 : 160}
              r={isMechaCore ? 14 : 11}
              fill={`url(#${coreGlowId})`}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <ellipse
              cx="116"
              cy="155"
              rx="4"
              ry="2.5"
              fill="#FFFFFF"
              opacity="0.8"
            />

            {/* Main Sculpted Head Capsule */}
            <rect
              x="54"
              y="48"
              width="132"
              height="92"
              rx={stage === "Hatchling" ? 44 : 36}
              fill={`url(#${shellGradId})`}
              stroke={chassis.rim}
              strokeWidth="2.5"
            />

            {/* Upper-Left Specular Ceramic Rim Highlight */}
            <path
              d="M 72 64 C 84 54, 114 52, 134 56"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.72"
            />
            <circle cx="145" cy="58" r="2.6" fill="#FFFFFF" opacity="0.72" />

            {/* Beveled Glossy Glass Visor */}
            <rect
              x="68"
              y="64"
              width="104"
              height="60"
              rx="22"
              fill={`url(#${visorGradId})`}
              stroke="#FBF8F3"
              strokeOpacity="0.45"
              strokeWidth="2"
            />
          </g>

          {/* Visor Facial Expressions */}
          <g>
            {/* Visor Eyes */}
            {visorStyle === "cyber-visor" ? (
              <g>
                <rect
                  x="80"
                  y="83"
                  width="80"
                  height="16"
                  rx="8"
                  fill={eyeColor}
                  opacity="0.24"
                />
                <rect
                  x="84"
                  y="87"
                  width="72"
                  height="8"
                  rx="4"
                  fill={eyeColor}
                />
                <circle cx="96" cy="91" r="2.2" fill="#FFFFFF" opacity="0.9" />
                <circle cx="144" cy="91" r="2.2" fill="#FFFFFF" opacity="0.9" />
              </g>
            ) : visorStyle === "pixel-heart" ? (
              <g fill={eyeColor}>
                {/* Left Heart Eye */}
                <path d="M 96 99 C 96 99 84 91 84 84 C 84 80 88 77 92 79 C 94 80 96 83 96 83 C 96 83 98 80 100 79 C 104 77 108 80 108 84 C 108 91 96 99 96 99 Z" />
                {/* Right Heart Eye */}
                <path d="M 144 99 C 144 99 132 91 132 84 C 132 80 136 77 140 79 C 142 80 144 83 144 83 C 144 83 146 80 148 79 C 152 77 156 80 156 84 C 156 91 144 99 144 99 Z" />
              </g>
            ) : visorStyle === "scanner" ? (
              <g>
                <line
                  x1="82"
                  y1="89"
                  x2="158"
                  y2="89"
                  stroke={eyeColor}
                  strokeWidth="3"
                  strokeOpacity="0.45"
                  strokeLinecap="round"
                />
                <circle cx="98" cy="89" r="9" fill={eyeColor} />
                <circle cx="98" cy="89" r="3.5" fill="#191613" />
                <circle cx="142" cy="89" r="9" fill={eyeColor} />
                <circle cx="142" cy="89" r="3.5" fill="#191613" />
                <circle cx="95" cy="86" r="2.2" fill="#FFFFFF" />
                <circle cx="139" cy="86" r="2.2" fill="#FFFFFF" />
              </g>
            ) : emotion === "happy" ? (
              <g>
                <circle cx="96" cy="88" r="9.5" fill={eyeColor} />
                <circle cx="144" cy="88" r="9.5" fill={eyeColor} />
                <circle cx="93" cy="84" r="3.2" fill="#FFFFFF" />
                <circle cx="141" cy="84" r="3.2" fill="#FFFFFF" />
              </g>
            ) : emotion === "tired" ? (
              <g stroke={eyeColor} strokeWidth="4" strokeLinecap="round">
                <path d="M 86 90 Q 96 96 106 90" fill="none" />
                <path d="M 134 90 Q 144 96 154 90" fill="none" />
              </g>
            ) : emotion === "hungry" ? (
              <g>
                <ellipse cx="96" cy="89" rx="9" ry="6.5" fill={eyeColor} />
                <ellipse cx="144" cy="89" rx="9" ry="6.5" fill={eyeColor} />
                <circle cx="93" cy="87" r="2.5" fill="#FFFFFF" />
                <circle cx="141" cy="87" r="2.5" fill="#FFFFFF" />
              </g>
            ) : (
              <g stroke={eyeColor} strokeWidth="4" strokeLinecap="round">
                <line x1="87" y1="84" x2="104" y2="92" />
                <line x1="153" y1="84" x2="136" y2="92" />
                <circle cx="96" cy="92" r="4.5" fill={eyeColor} stroke="none" />
                <circle
                  cx="144"
                  cy="92"
                  r="4.5"
                  fill={eyeColor}
                  stroke="none"
                />
              </g>
            )}

            {/* Rosy studio cheeks on happy/comfort */}
            {(emotion === "happy" || activeAction === "comfort") && (
              <>
                <ellipse
                  cx="82"
                  cy="102"
                  rx="6"
                  ry="3.2"
                  fill="#FDA4AF"
                  opacity="0.55"
                />
                <ellipse
                  cx="158"
                  cy="102"
                  rx="6"
                  ry="3.2"
                  fill="#FDA4AF"
                  opacity="0.55"
                />
              </>
            )}

            {/* Visor Mouth / Equalizer */}
            {isTalking ? (
              <g fill={eyeColor}>
                <rect
                  x="105"
                  y="104"
                  width="4"
                  height="10"
                  rx="2"
                  className="animate-eq-bar"
                  style={{ animationDelay: "0s" }}
                />
                <rect
                  x="113"
                  y="101"
                  width="4"
                  height="14"
                  rx="2"
                  className="animate-eq-bar"
                  style={{ animationDelay: "0.12s" }}
                />
                <rect
                  x="121"
                  y="102"
                  width="4"
                  height="12"
                  rx="2"
                  className="animate-eq-bar"
                  style={{ animationDelay: "0.24s" }}
                />
                <rect
                  x="129"
                  y="105"
                  width="4"
                  height="9"
                  rx="2"
                  className="animate-eq-bar"
                  style={{ animationDelay: "0.08s" }}
                />
              </g>
            ) : emotion === "happy" ? (
              <path
                d="M 107 107 Q 120 118 133 107"
                fill="none"
                stroke={eyeColor}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            ) : emotion === "hungry" ? (
              <ellipse
                cx="120"
                cy="110"
                rx="7"
                ry="5"
                fill="none"
                stroke={eyeColor}
                strokeWidth="3"
              />
            ) : emotion === "tired" ? (
              <line
                x1="112"
                y1="110"
                x2="128"
                y2="110"
                stroke={eyeColor}
                strokeWidth="3"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M 108 113 Q 120 104 132 113"
                fill="none"
                stroke={eyeColor}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            )}

            {/* Diagonal Glass Visor Reflection Ribbon */}
            <path
              d="M 74 74 C 82 67, 94 66, 114 66 L 88 116 C 77 116, 70 110, 70 100 Z"
              fill={`url(#${visorSheenId})`}
              pointerEvents="none"
            />
          </g>
        </svg>
      </div>

      {/* Crisp Warm-Studio Status Badge */}
      {size !== "sm" && (
        <div
          className={`order-3 mt-2 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold shadow-[0_6px_16px_-6px_rgba(62,46,30,0.18)] ${emo.badgeBg}`}
        >
          <span className={`h-2 w-2 rounded-full ${emo.dotColor}`} />
          <span>{stage}</span>
          <span className="text-[#B8AD9E]">•</span>
          <span>{emo.label}</span>
        </div>
      )}
    </div>
  );
}

export default RobotPet;
