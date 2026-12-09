"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Loader2,
  Lock,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Zap,
} from "lucide-react";
import { RobotPet } from "@/components/RobotPet";
import type {
  ChassisColor,
  EvolutionStage,
  PetAccessory,
  PetCustomization,
  PetEmotion,
  VisorStyle,
} from "@/lib/petLogic";

export type ShopCategory = "all" | "chassis" | "visor" | "accessory";
export type ItemRarity = "STARTER" | "RARE" | "CYBER-EPIC";

interface BaseShopItem {
  id: string;
  name: string;
  description: string;
  rarity: ItemRarity;
  unlockXp: number;
}

type ShopItem =
  | (BaseShopItem & { category: "chassis"; value: ChassisColor })
  | (BaseShopItem & { category: "visor"; value: VisorStyle })
  | (BaseShopItem & { category: "accessory"; value: PetAccessory });

const SHOP_ITEMS: readonly ShopItem[] = [
  // Chassis finishes
  {
    id: "chassis-cyan",
    category: "chassis",
    value: "cyan",
    name: "Cyber Cyan",
    description: "Standard orbital alloy with electric cyan trim.",
    rarity: "STARTER",
    unlockXp: 0,
  },
  {
    id: "chassis-amber",
    category: "chassis",
    value: "amber",
    name: "Solar Amber",
    description: "Warm anodized bronze-gold thermal plating.",
    rarity: "STARTER",
    unlockXp: 0,
  },
  {
    id: "chassis-emerald",
    category: "chassis",
    value: "emerald",
    name: "Bio Emerald",
    description: "Emerald nano-weave tuned for eco-scanners.",
    rarity: "RARE",
    unlockXp: 25,
  },
  {
    id: "chassis-violet",
    category: "chassis",
    value: "violet",
    name: "Nebula Violet",
    description: "Deep-space ultraviolet titanium coating.",
    rarity: "RARE",
    unlockXp: 25,
  },
  {
    id: "chassis-rose",
    category: "chassis",
    value: "rose",
    name: "Plasma Rose",
    description: "Overclocked crimson-rose photon armor.",
    rarity: "CYBER-EPIC",
    unlockXp: 50,
  },

  // Visor optics
  {
    id: "visor-standard",
    category: "visor",
    value: "standard",
    name: "Standard Optics",
    description: "Expressive OLED arcs built for daily bonding.",
    rarity: "STARTER",
    unlockXp: 0,
  },
  {
    id: "visor-scanner",
    category: "visor",
    value: "scanner",
    name: "Lidar Scanner",
    description: "Precision target reticles with dual optical ticks.",
    rarity: "STARTER",
    unlockXp: 0,
  },
  {
    id: "visor-cyber",
    category: "visor",
    value: "cyber-visor",
    name: "Cyber Visor",
    description: "Sleek horizon neon bar with twin focal nodes.",
    rarity: "RARE",
    unlockXp: 25,
  },
  {
    id: "visor-heart",
    category: "visor",
    value: "pixel-heart",
    name: "Pixel Heart",
    description: "Affection-synced glowing heart matrix.",
    rarity: "CYBER-EPIC",
    unlockXp: 50,
  },

  // Headgear
  {
    id: "acc-antenna",
    category: "accessory",
    value: "antenna",
    name: "Pulse Antenna",
    description: "Classic harmonic telemetry beacon.",
    rarity: "STARTER",
    unlockXp: 0,
  },
  {
    id: "acc-cat-ears",
    category: "accessory",
    value: "cat-ears",
    name: "Cyber Cat-Ears",
    description: "Articulated acoustic receivers with neon cores.",
    rarity: "RARE",
    unlockXp: 25,
  },
  {
    id: "acc-halo",
    category: "accessory",
    value: "halo",
    name: "Energy Halo",
    description: "Levitating magnetic plasma ring.",
    rarity: "RARE",
    unlockXp: 25,
  },
  {
    id: "acc-crown",
    category: "accessory",
    value: "crown",
    name: "Cyber Crown",
    description: "Tri-spire sovereign crest with core crystal.",
    rarity: "CYBER-EPIC",
    unlockXp: 50,
  },
];

const CATEGORY_TABS: ReadonlyArray<{ id: ShopCategory; label: string }> = [
  { id: "all", label: "All Gear" },
  { id: "chassis", label: "Chassis" },
  { id: "visor", label: "Visors" },
  { id: "accessory", label: "Headgear" },
];

const RARITY_STYLES: Record<ItemRarity, string> = {
  STARTER: "border-slate-600/60 bg-slate-800/80 text-slate-300",
  RARE: "border-cyan-400/40 bg-cyan-500/15 text-cyan-200",
  "CYBER-EPIC": "border-fuchsia-400/45 bg-fuchsia-500/15 text-fuchsia-200",
};

const CHASSIS_HEX: Record<
  ChassisColor,
  { shell: string; accent: string; soft: string }
> = {
  cyan: { shell: "#1e293b", accent: "#22d3ee", soft: "#67e8f9" },
  emerald: { shell: "#132a25", accent: "#34d399", soft: "#6ee7b7" },
  amber: { shell: "#292017", accent: "#fbbf24", soft: "#fde68a" },
  violet: { shell: "#211a36", accent: "#a78bfa", soft: "#ddd6fe" },
  rose: { shell: "#2b1621", accent: "#fb7185", soft: "#fecdd3" },
};

function ShopItemThumbnail({ item }: { item: ShopItem }) {
  if (item.category === "chassis") {
    const palette = CHASSIS_HEX[item.value];
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
        <rect
          x="6"
          y="6"
          width="36"
          height="36"
          rx="11"
          fill={palette.shell}
          stroke={palette.accent}
          strokeWidth="2.2"
        />
        <circle cx="24" cy="24" r="9" fill="#020617" stroke={palette.accent} strokeWidth="2" />
        <circle cx="24" cy="24" r="4.5" fill={palette.soft} />
      </svg>
    );
  }

  if (item.category === "visor") {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
        <rect
          x="4"
          y="11"
          width="40"
          height="26"
          rx="9"
          fill="#020617"
          stroke="#22d3ee"
          strokeWidth="2"
        />
        {item.value === "standard" && (
          <g fill="none" stroke="#67e8f9" strokeWidth="2.6" strokeLinecap="round">
            <path d="M12 25 Q16 19 20 25" />
            <path d="M28 25 Q32 19 36 25" />
          </g>
        )}
        {item.value === "cyber-visor" && (
          <g>
            <rect
              x="9"
              y="19"
              width="30"
              height="10"
              rx="5"
              fill="#22d3ee"
              fillOpacity="0.22"
              stroke="#67e8f9"
              strokeWidth="1.8"
            />
            <rect x="13" y="22" width="7" height="4" rx="2" fill="#67e8f9" />
            <rect x="28" y="22" width="7" height="4" rx="2" fill="#67e8f9" />
          </g>
        )}
        {item.value === "pixel-heart" && (
          <g fill="#f472b6">
            <path d="M16 29 L11.5 24.5 A3 3 0 0 1 16 20 A3 3 0 0 1 20.5 24.5 Z" />
            <path d="M32 29 L27.5 24.5 A3 3 0 0 1 32 20 A3 3 0 0 1 36.5 24.5 Z" />
          </g>
        )}
        {item.value === "scanner" && (
          <g stroke="#67e8f9" fill="none">
            <circle cx="16" cy="24" r="5" strokeWidth="1.8" />
            <circle cx="16" cy="24" r="1.8" fill="#22d3ee" />
            <circle cx="32" cy="24" r="5" strokeWidth="1.8" />
            <circle cx="32" cy="24" r="1.8" fill="#22d3ee" />
          </g>
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
      <rect
        x="4"
        y="4"
        width="40"
        height="40"
        rx="10"
        fill="#0b1224"
        stroke="#334155"
        strokeWidth="1.5"
      />
      {item.value === "antenna" && (
        <g>
          <line
            x1="24"
            y1="35"
            x2="24"
            y2="18"
            stroke="#94a3b8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="24" cy="14" r="5.5" fill="#22d3ee" />
          <circle cx="24" cy="14" r="2.2" fill="#ffffff" />
        </g>
      )}
      {item.value === "halo" && (
        <ellipse
          cx="24"
          cy="24"
          rx="14"
          ry="5.5"
          fill="none"
          stroke="#22d3ee"
          strokeWidth="3.2"
        />
      )}
      {item.value === "cat-ears" && (
        <g>
          <polygon
            points="10,33 14,14 22,30"
            fill="#1e293b"
            stroke="#22d3ee"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon
            points="38,33 34,14 26,30"
            fill="#1e293b"
            stroke="#22d3ee"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      )}
      {item.value === "crown" && (
        <g>
          <path
            d="M10 32 L12 16 L19 23 L24 13 L29 23 L36 16 L38 32 Z"
            fill="#1e293b"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="2.5" fill="#22d3ee" />
        </g>
      )}
    </svg>
  );
}

function applyItemToCustomization(
  base: PetCustomization,
  item: ShopItem
): PetCustomization {
  if (item.category === "chassis") {
    return { ...base, chassis: item.value };
  }
  if (item.category === "visor") {
    return { ...base, visor: item.value };
  }
  return { ...base, accessory: item.value };
}

function isItemSelectedIn(
  custom: PetCustomization,
  item: ShopItem
): boolean {
  if (item.category === "chassis") {
    return custom.chassis === item.value;
  }
  if (item.category === "visor") {
    return custom.visor === item.value;
  }
  return custom.accessory === item.value;
}

export interface TomoGearShopProps {
  petName: string;
  stage: EvolutionStage;
  emotion: PetEmotion;
  petXp: number;
  savedCustomization: PetCustomization;
  draftName: string;
  draftCustomization: PetCustomization;
  saving: boolean;
  error: string | null;
  notice: string | null;
  onDraftNameChange: (name: string) => void;
  onDraftCustomizationChange: (next: PetCustomization) => void;
  onHoverPreviewChange?: (preview: PetCustomization | null) => void;
  onReset: () => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
}

export function TomoGearShop({
  petName,
  stage,
  emotion,
  petXp,
  savedCustomization,
  draftName,
  draftCustomization,
  saving,
  error,
  notice,
  onDraftNameChange,
  onDraftCustomizationChange,
  onHoverPreviewChange,
  onReset,
  onSave,
}: TomoGearShopProps) {
  const [category, setCategory] = useState<ShopCategory>("all");
  const [hoveredItem, setHoveredItem] = useState<ShopItem | null>(null);

  const previewCustomization = hoveredItem
    ? applyItemToCustomization(draftCustomization, hoveredItem)
    : draftCustomization;

  const isHoverLocked = hoveredItem ? petXp < hoveredItem.unlockXp : false;
  const hasUnsavedChanges =
    draftName.trim() !== petName ||
    draftCustomization.chassis !== savedCustomization.chassis ||
    draftCustomization.visor !== savedCustomization.visor ||
    draftCustomization.accessory !== savedCustomization.accessory;

  const filteredItems =
    category === "all"
      ? SHOP_ITEMS
      : SHOP_ITEMS.filter((item) => item.category === category);

  function setHover(item: ShopItem | null) {
    setHoveredItem(item);
    onHoverPreviewChange?.(
      item ? applyItemToCustomization(draftCustomization, item) : null
    );
  }

  function handleSelectItem(item: ShopItem) {
    if (petXp < item.unlockXp) {
      return;
    }
    const next = applyItemToCustomization(draftCustomization, item);
    onDraftCustomizationChange(next);
    setHoveredItem(null);
    onHoverPreviewChange?.(null);
  }

  return (
    <div className="grid items-start gap-5 md:grid-cols-12">
      {/* Sticky Holo-Stage Preview & Equip Panel */}
      <form
        onSubmit={onSave}
        className="space-y-4 rounded-2xl border border-cyan-500/25 bg-slate-950/80 p-4 shadow-[0_0_40px_-18px_rgba(34,211,238,0.35)] md:sticky md:top-20 md:col-span-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <ShoppingBag className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            <h3 className="font-mono text-xs font-semibold tracking-wider text-cyan-200 uppercase">
              TomoGear Holo-Stage
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-200">
            <Zap className="h-3 w-3" aria-hidden="true" />
            <span>{petXp} XP</span>
          </span>
        </div>

        {/* Illuminated Preview Bay */}
        <div className="relative flex flex-col items-center overflow-hidden rounded-xl border border-slate-800 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.12),rgba(2,6,23,0.95)_70%)] px-3 pt-3 pb-4">
          <div className="mb-1 flex w-full items-center justify-between">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${
                isHoverLocked
                  ? "border-rose-400/40 bg-rose-500/15 text-rose-200"
                  : hoveredItem
                    ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200"
                    : hasUnsavedChanges
                      ? "border-amber-400/45 bg-amber-500/15 text-amber-200"
                      : "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
              }`}
            >
              <Eye className="h-3 w-3" aria-hidden="true" />
              <span>
                {isHoverLocked
                  ? `Locked (${hoveredItem?.unlockXp} XP)`
                  : hoveredItem
                    ? `Preview: ${hoveredItem.name}`
                    : hasUnsavedChanges
                      ? "Unsaved Look"
                      : "Equipped Look"}
              </span>
            </span>
          </div>

          <RobotPet
            stage={stage}
            emotion={emotion}
            name={draftName.trim() || petName}
            size="md"
            customization={previewCustomization}
            showPedestal
          />

          <div className="mt-1 flex flex-wrap justify-center gap-1.5 font-mono text-[10px] text-slate-400">
            <span className="rounded bg-slate-900/90 px-2 py-0.5">
              {previewCustomization.chassis}
            </span>
            <span className="rounded bg-slate-900/90 px-2 py-0.5">
              {previewCustomization.visor}
            </span>
            <span className="rounded bg-slate-900/90 px-2 py-0.5">
              {previewCustomization.accessory}
            </span>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-950/45 px-3 py-2 text-xs text-rose-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-200"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{notice}</span>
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
            onChange={(e) => onDraftNameChange(e.target.value)}
            disabled={saving}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setHoveredItem(null);
              onHoverPreviewChange?.(null);
              onReset();
            }}
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-white disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.3)] transition hover:brightness-110 disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Equipping...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Equip &amp; Save Look</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Right Storefront Catalog */}
      <div className="space-y-4 md:col-span-7">
        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Cyber-Shop categories"
          className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 p-1.5"
        >
          {CATEGORY_TABS.map((tab) => {
            const count =
              tab.id === "all"
                ? SHOP_ITEMS.length
                : SHOP_ITEMS.filter((i) => i.category === tab.id).length;
            const selected = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setCategory(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  selected
                    ? "bg-cyan-500/20 text-cyan-200 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.45)]"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <span>{tab.label}</span>
                <span className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bento Collectible Cards Grid */}
        <div className="grid max-h-[520px] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          {filteredItems.map((item) => {
            const unlocked = petXp >= item.unlockXp;
            const isEquipped = isItemSelectedIn(savedCustomization, item);
            const isPreviewSelected = isItemSelectedIn(
              draftCustomization,
              item
            );
            const isDraftOnly = isPreviewSelected && !isEquipped;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectItem(item)}
                onMouseEnter={() => setHover(item)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(item)}
                onBlur={() => setHover(null)}
                aria-disabled={!unlocked}
                className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                  !unlocked
                    ? "cursor-not-allowed border-slate-800/70 bg-slate-950/55 opacity-75 hover:border-rose-400/35"
                    : isDraftOnly
                      ? "border-amber-400/60 bg-amber-500/10 shadow-[0_0_24px_-12px_rgba(251,191,36,0.5)]"
                      : isEquipped
                        ? "border-cyan-400/60 bg-cyan-500/10 shadow-[0_0_24px_-12px_rgba(34,211,238,0.5)]"
                        : "border-slate-800 bg-slate-950/80 hover:-translate-y-0.5 hover:border-cyan-400/45 hover:bg-slate-900/90"
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-3">
                    <ShopItemThumbnail item={item} />
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.name}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider ${RARITY_STYLES[item.rarity]}`}
                      >
                        {item.rarity}
                      </span>
                    </div>
                  </div>

                  {/* XP Cost / Unlock Badge */}
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      item.unlockXp === 0
                        ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-300"
                        : unlocked
                          ? "border-cyan-400/35 bg-cyan-500/10 text-cyan-200"
                          : "border-rose-400/35 bg-rose-500/10 text-rose-200"
                    }`}
                  >
                    {item.unlockXp === 0 ? "FREE" : `${item.unlockXp} XP`}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                  {item.description}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2">
                  <span className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">
                    {item.category}
                  </span>

                  {!unlocked ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-rose-300">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      <span>LOCKED • NEED {item.unlockXp} XP</span>
                    </span>
                  ) : isDraftOnly ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-amber-300">
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      <span>PREVIEWING</span>
                    </span>
                  ) : isEquipped ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-cyan-300">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <span>EQUIPPED</span>
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] font-medium text-slate-400 group-hover:text-cyan-200">
                      CLICK TO PREVIEW
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
