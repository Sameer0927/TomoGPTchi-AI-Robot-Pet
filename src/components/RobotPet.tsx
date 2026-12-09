"use client";

import { useId } from "react";
import {
  normalizeCustomization,
  type CareAction,
  type ChassisColor,
  type EvolutionStage,
  type PetCustomization,
  type PetEmotion,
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

const SIZE_CLASSES: Record<NonNullable<RobotPetProps["size"]>, string> = {
  sm: "h-36 w-36",
  md: "h-48 w-48 sm:h-56 sm:w-56",
  lg: "h-60 w-60 sm:h-68 sm:w-68",
};

interface ChassisPalette {
  shellTop: string;
  shellMid: string;
  shellBottom: string;
  accent: string;
  visorText: string;
  glow: string;
}

const CHASSIS_PALETTES: Record<ChassisColor, ChassisPalette> = {
  cyan: {
    shellTop: "#334155",
    shellMid: "#1e293b",
    shellBottom: "#0f172a",
    accent: "#22d3ee",
    visorText: "#67e8f9",
    glow: "rgba(34, 211, 238, 0.36)",
  },
  emerald: {
    shellTop: "#1e3a34",
    shellMid: "#132a25",
    shellBottom: "#091916",
    accent: "#34d399",
    visorText: "#6ee7b7",
    glow: "rgba(52, 211, 153, 0.36)",
  },
  amber: {
    shellTop: "#3f3222",
    shellMid: "#292017",
    shellBottom: "#17110b",
    accent: "#fbbf24",
    visorText: "#fde68a",
    glow: "rgba(251, 191, 36, 0.36)",
  },
  violet: {
    shellTop: "#33294d",
    shellMid: "#211a36",
    shellBottom: "#110d1f",
    accent: "#a78bfa",
    visorText: "#ddd6fe",
    glow: "rgba(167, 139, 250, 0.38)",
  },
  rose: {
    shellTop: "#422433",
    shellMid: "#2b1621",
    shellBottom: "#170b12",
    accent: "#fb7185",
    visorText: "#fecdd3",
    glow: "rgba(251, 113, 133, 0.36)",
  },
};

const EMOTION_LABELS: Record<PetEmotion, string> = {
  happy: "Optimal & Happy",
  hungry: "Low Fuel",
  tired: "Low Battery",
  sad: "Missing You",
  critical: "Critical Telemetry",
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
  return "animate-pet-float";
}

export function RobotPet({
  stage,
  emotion,
  activeAction = null,
  isTalking = false,
  name = "TomoGPTchi",
  size = "lg",
  customization,
  showPedestal = false,
}: RobotPetProps) {
  const uid = useId().replace(/:/g, "");
  const custom = normalizeCustomization(customization);
  const chassisPalette = CHASSIS_PALETTES[custom.chassis];
  const isCritical = emotion === "critical";
  const isSleeping = activeAction === "sleep";

  const accentColor = isCritical
    ? "#fb7185"
    : activeAction === "charge"
      ? "#fde047"
      : activeAction === "comfort"
        ? "#f472b6"
        : chassisPalette.accent;

  const visorTextColor = isCritical ? "#fecdd3" : chassisPalette.visorText;
  const ambientGlow = isCritical
    ? "rgba(251, 113, 133, 0.48)"
    : chassisPalette.glow;

  const motionClass = getMotionClass(emotion, activeAction, isTalking);

  const shellGradId = `shell-${uid}`;
  const visorGradId = `visor-${uid}`;
  const coreGradId = `core-${uid}`;
  const beamGradId = `beam-${uid}`;

  const isSparkOrHigher = stage === "SparkBot" || stage === "MechaCore";
  const isMechaCore = stage === "MechaCore";
  const headTopY = isSparkOrHigher ? 56 : 62;

  return (
    <div
      className={`relative flex items-center justify-center select-none ${SIZE_CLASSES[size]}`}
      role="img"
      aria-label={`${name}, a ${stage} robot pet (${custom.chassis} chassis, ${custom.visor} visor, ${custom.accessory} gear) currently feeling ${EMOTION_LABELS[emotion]}`}
    >
      {/* Ambient aura behind robot */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full blur-2xl transition-colors duration-500"
        style={{ background: ambientGlow }}
      />

      {/* Stationary illuminated cyber-pedestal */}
      {showPedestal && (
        <svg
          aria-hidden="true"
          viewBox="0 0 260 260"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id={beamGradId} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.26" />
              <stop offset="60%" stopColor={accentColor} stopOpacity="0.07" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Rising holographic column */}
          <polygon
            points="66,236 90,72 170,72 194,236"
            fill={`url(#${beamGradId})`}
          />
          {/* Pedestal outer deck */}
          <ellipse
            cx="130"
            cy="241"
            rx="84"
            ry="15"
            fill="#020617"
            fillOpacity="0.92"
            stroke={accentColor}
            strokeWidth="1.5"
            strokeOpacity="0.45"
          />
          {/* Pedestal dashed telemetry ring */}
          <ellipse
            cx="130"
            cy="238"
            rx="72"
            ry="12"
            fill="none"
            stroke={accentColor}
            strokeWidth="1.4"
            strokeDasharray="6 6"
            opacity="0.65"
          />
          {/* Inner glowing emitter ring */}
          <ellipse
            cx="130"
            cy="236"
            rx="52"
            ry="8.5"
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth="2"
            strokeOpacity="0.85"
          />
          <ellipse
            cx="130"
            cy="236"
            rx="28"
            ry="4.5"
            fill="#ffffff"
            fillOpacity="0.28"
          />
        </svg>
      )}

      <svg
        viewBox="0 0 260 260"
        className={`relative h-full w-full overflow-visible drop-shadow-[0_14px_26px_rgba(2,6,23,0.75)] ${motionClass}`}
      >
        <defs>
          <linearGradient id={shellGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={chassisPalette.shellTop} />
            <stop offset="50%" stopColor={chassisPalette.shellMid} />
            <stop offset="100%" stopColor={chassisPalette.shellBottom} />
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
              fill={chassisPalette.shellBottom}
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
              fill={chassisPalette.shellBottom}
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
              fill={chassisPalette.shellMid}
              stroke={accentColor}
              strokeWidth="1.5"
            />
            <rect
              x="144"
              y="196"
              width="24"
              height="14"
              rx="7"
              fill={chassisPalette.shellMid}
              stroke={accentColor}
              strokeWidth="1.5"
            />
          </g>
        )}

        {/* Customizable Head Accessory */}
        {custom.accessory === "antenna" &&
          (!isSparkOrHigher ? (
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
                    fill={chassisPalette.shellBottom}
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
          ))}

        {custom.accessory === "halo" && (
          <g aria-hidden="true">
            <ellipse
              cx="130"
              cy={headTopY - 22}
              rx="42"
              ry="10"
              fill="none"
              stroke={accentColor}
              strokeWidth="4"
              className="animate-antenna-pulse"
            />
            <ellipse
              cx="130"
              cy={headTopY - 22}
              rx="42"
              ry="10"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.5"
              opacity="0.7"
            />
          </g>
        )}

        {custom.accessory === "cat-ears" && (
          <g aria-hidden="true">
            <polygon
              points={`78,${headTopY + 12} 68,${headTopY - 24} 106,${headTopY + 4}`}
              fill={`url(#${shellGradId})`}
              stroke={accentColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <polygon
              points={`80,${headTopY + 6} 74,${headTopY - 14} 97,${headTopY + 2}`}
              fill={accentColor}
              opacity="0.65"
            />
            <polygon
              points={`182,${headTopY + 12} 192,${headTopY - 24} 154,${headTopY + 4}`}
              fill={`url(#${shellGradId})`}
              stroke={accentColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <polygon
              points={`180,${headTopY + 6} 186,${headTopY - 14} 163,${headTopY + 2}`}
              fill={accentColor}
              opacity="0.65"
            />
          </g>
        )}

        {custom.accessory === "crown" && (
          <g aria-hidden="true">
            <path
              d={`M96 ${headTopY + 4} L92 ${headTopY - 22} L112 ${headTopY - 8} L130 ${headTopY - 30} L148 ${headTopY - 8} L168 ${headTopY - 22} L164 ${headTopY + 4} Z`}
              fill={chassisPalette.shellMid}
              stroke={accentColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle
              cx="130"
              cy={headTopY - 12}
              r="5"
              fill={accentColor}
              className="animate-antenna-pulse"
            />
            <circle cx="94" cy={headTopY - 18} r="3" fill="#fde047" />
            <circle cx="166" cy={headTopY - 18} r="3" fill="#fde047" />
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
              fill={chassisPalette.shellMid}
              stroke={accentColor}
              strokeWidth="2"
            />
            <rect
              x="192"
              y="92"
              width="14"
              height="34"
              rx="7"
              fill={chassisPalette.shellMid}
              stroke={accentColor}
              strokeWidth="2"
            />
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
            <path
              d="M94 74 Q130 64 166 74"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle
              cx="130"
              cy="172"
              r="8"
              fill={chassisPalette.shellBottom}
              stroke={accentColor}
              strokeWidth="1.8"
            />
            <circle cx="130" cy="172" r="4" fill={accentColor} />
          </g>
        ) : (
          <g>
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
            {isMechaCore && (
              <>
                <path
                  d="M66 148 L88 138 L88 164 L64 162 Z"
                  fill={chassisPalette.shellMid}
                  stroke={accentColor}
                  strokeWidth="2"
                />
                <path
                  d="M194 148 L172 138 L172 164 L196 162 Z"
                  fill={chassisPalette.shellMid}
                  stroke={accentColor}
                  strokeWidth="2"
                />
              </>
            )}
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

        <path
          d={isSparkOrHigher ? "M92 80 H168" : "M96 88 H164"}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Customizable Visor Eye Styles + Emotion Reactions */}
        {isSleeping ? (
          <g
            stroke={visorTextColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M98 106 Q108 114 118 106" />
            <path d="M142 106 Q152 114 162 106" />
            <line x1="124" y1="120" x2="136" y2="120" strokeWidth="2.5" />
          </g>
        ) : isCritical ? (
          <g stroke={visorTextColor} strokeWidth="4" strokeLinecap="round">
            <line x1="100" y1="98" x2="116" y2="112" />
            <line x1="116" y1="98" x2="100" y2="112" />
            <line x1="144" y1="98" x2="160" y2="112" />
            <line x1="160" y1="98" x2="144" y2="112" />
          </g>
        ) : custom.visor === "cyber-visor" ? (
          <g>
            <rect
              x="92"
              y="95"
              width="76"
              height="16"
              rx="8"
              fill={accentColor}
              opacity="0.22"
              stroke={visorTextColor}
              strokeWidth="2"
            />
            <rect
              x={emotion === "tired" ? 100 : 102}
              y={emotion === "tired" ? 101 : 99}
              width="16"
              height={emotion === "tired" ? 4 : 8}
              rx="3"
              fill={visorTextColor}
            />
            <rect
              x={emotion === "tired" ? 144 : 142}
              y={emotion === "tired" ? 101 : 99}
              width="16"
              height={emotion === "tired" ? 4 : 8}
              rx="3"
              fill={visorTextColor}
            />
          </g>
        ) : custom.visor === "pixel-heart" ? (
          <g fill={emotion === "sad" ? "#93c5fd" : "#f472b6"}>
            <path d="M108 113 L100 105 A5 5 0 0 1 108 98 A5 5 0 0 1 116 105 Z" />
            <path d="M152 113 L144 105 A5 5 0 0 1 152 98 A5 5 0 0 1 160 105 Z" />
          </g>
        ) : custom.visor === "scanner" ? (
          <g stroke={visorTextColor} fill="none">
            <circle cx="108" cy="104" r="9" strokeWidth="2" />
            <circle cx="108" cy="104" r="3" fill={accentColor} />
            <line x1="96" y1="104" x2="120" y2="104" strokeWidth="1.2" opacity="0.6" />
            <circle cx="152" cy="104" r="9" strokeWidth="2" />
            <circle cx="152" cy="104" r="3" fill={accentColor} />
            <line x1="140" y1="104" x2="164" y2="104" strokeWidth="1.2" opacity="0.6" />
          </g>
        ) : emotion === "happy" ? (
          <g>
            <path
              d="M98 106 Q108 94 118 106"
              fill="none"
              stroke={visorTextColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M142 106 Q152 94 162 106"
              fill="none"
              stroke={visorTextColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="96" cy="116" r="4" fill="#f472b6" opacity="0.55" />
            <circle cx="164" cy="116" r="4" fill="#f472b6" opacity="0.55" />
          </g>
        ) : emotion === "hungry" ? (
          <g>
            <circle cx="108" cy="104" r="7.5" fill={visorTextColor} />
            <circle cx="152" cy="104" r="7.5" fill={visorTextColor} />
            <circle cx="110" cy="101" r="2.5" fill="#020617" />
            <circle cx="154" cy="101" r="2.5" fill="#020617" />
          </g>
        ) : emotion === "tired" ? (
          <g>
            <rect
              x="98"
              y="102"
              width="20"
              height="6"
              rx="3"
              fill={visorTextColor}
            />
            <rect
              x="142"
              y="102"
              width="20"
              height="6"
              rx="3"
              fill={visorTextColor}
            />
          </g>
        ) : (
          <g
            stroke={visorTextColor}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M98 108 L116 100" />
            <path d="M162 108 L144 100" />
            <circle
              cx="108"
              cy="112"
              r="3"
              fill={visorTextColor}
              stroke="none"
            />
            <circle
              cx="152"
              cy="112"
              r="3"
              fill={visorTextColor}
              stroke="none"
            />
          </g>
        )}

        {/* Mouth / Voice Equalizer */}
        {!isSleeping &&
          (isTalking ? (
            <g fill={accentColor}>
              <rect
                x="114"
                y="118"
                width="4"
                height="10"
                rx="2"
                className="animate-eq-bar"
              />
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
              stroke={visorTextColor}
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
              stroke={visorTextColor}
              strokeWidth="3"
            />
          ) : emotion === "tired" ? (
            <line
              x1="122"
              y1="121"
              x2="138"
              y2="121"
              stroke={visorTextColor}
              strokeWidth="3"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M118 125 Q130 116 142 125"
              fill="none"
              stroke={visorTextColor}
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
