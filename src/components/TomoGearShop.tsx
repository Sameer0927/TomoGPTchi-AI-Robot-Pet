"use client";

import { useState, type FormEvent } from "react";
import {
  Check,
  Loader2,
  Lock,
  Palette,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";
import RobotPet from "@/components/RobotPet";
import type {
  ChassisColor,
  EvolutionStage,
  PetAccessory,
  PetCustomization,
  PetEmotion,
  VisorStyle,
} from "@/lib/petLogic";

type ShopCategory = "all" | "chassis" | "visor" | "accessory";
type ItemRarity = "STARTER" | "RARE" | "CYBER-EPIC";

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

const SHOP_ITEMS: ReadonlyArray<ShopItem> = [
  // Chassis Shells
  {
    id: "chassis-cyan",
    category: "chassis",
    value: "cyan",
    name: "Glacier Cyan",
    description: "Glossy aqua-ceramic studio coat",
    rarity: "STARTER",
    unlockXp: 0,
  },
  {
    id: "chassis-amber",
    category: "chassis",
    value: "amber",
    name: "Honey Amber",
    description: "Sunlit tangerine vinyl finish",
    rarity: "STARTER",
    unlockXp: 0,
  },
  {
    id: "chassis-emerald",
    category: "chassis",
    value: "emerald",
    name: "Mint Emerald",
    description: "Fresh botanical ceramic glaze",
    rarity: "RARE",
    unlockXp: 25,
  },
  {
    id: "chassis-violet",
    category: "chassis",
    value: "violet",
    name: "Lavender Mist",
    description: "Soft orchid-violet studio shell",
    rarity: "RARE",
    unlockXp: 25,
  },
  {
    id: "chassis-rose",
    category: "chassis",
    value: "rose",
    name: "Coral Blossom",
    description: "Collector rose-porcelain edition",
    rarity: "CYBER-EPIC",
    unlockXp: 50,
  },

  // Visor Optics
  {
    id: "visor-standard",
    category: "visor",
    value: "standard",
    name: "Classic Pupils",
    description: "Warm friendly glass-dome optics",
    rarity: "STARTER",
    unlockXp: 0,
  },
  {
    id: "visor-scanner",
    category: "visor",
    value: "scanner",
    name: "Studio Scanner",
    description: "Precision optical telemetry lens",
    rarity: "STARTER",
    unlockXp: 0,
  },
  {
    id: "visor-cyber",
    category: "visor",
    value: "cyber-visor",
    name: "Holo-Band",
    description: "Sleek panoramic lightbar visor",
    rarity: "RARE",
    unlockXp: 25,
  },
  {
    id: "visor-heart",
    category: "visor",
    value: "pixel-heart",
    name: "Heart Spark",
    description: "Affection-reactive twin hearts",
    rarity: "CYBER-EPIC",
    unlockXp: 50,
  },

  // Headgear Accessories
  {
    id: "acc-antenna",
    category: "accessory",
    value: "antenna",
    name: "Beacon Node",
    description: "Classic porcelain signal antenna",
    rarity: "STARTER",
    unlockXp: 0,
  },
  {
    id: "acc-cat-ears",
    category: "accessory",
    value: "cat-ears",
    name: "Kitsune Ears",
    description: "Sculpted twin acoustic ears",
    rarity: "RARE",
    unlockXp: 25,
  },
  {
    id: "acc-halo",
    category: "accessory",
    value: "halo",
    name: "Sunbeam Halo",
    description: "Floating brushed-gold halo ring",
    rarity: "RARE",
    unlockXp: 25,
  },
  {
    id: "acc-crown",
    category: "accessory",
    value: "crown",
    name: "Royal Tiara",
    description: "Collector gilded studio crown",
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
  STARTER: "border-stone-200 bg-stone-100 text-stone-700",
  RARE: "border-sky-200 bg-sky-50 text-sky-800",
  "CYBER-EPIC": "border-violet-200 bg-violet-50 text-violet-800",
};

const CHASSIS_SWATCH: Record<
  ChassisColor,
  { hi: string; mid: string; lo: string }
> = {
  cyan: { hi: "#DDF9FC", mid: "#4FD1E8", lo: "#0E84A1" },
  emerald: { hi: "#DCFAEC", mid: "#4CD49A", lo: "#0D8359" },
  amber: { hi: "#FEF3D1", mid: "#F5B83D", lo: "#B86B0A" },
  violet: { hi: "#EFE6FE", mid: "#AA80F9", lo: "#6533C7" },
  rose: { hi: "#FFE2E9", mid: "#F77898", lo: "#B92850" },
};

function ShopItemThumbnail({ item }: { item: ShopItem }) {
  if (item.category === "chassis") {
    const sw = CHASSIS_SWATCH[item.value];
    const gradId = `thumb-${item.id}`;
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11">
        <defs>
          <radialGradient id={gradId} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor={sw.hi} />
            <stop offset="55%" stopColor={sw.mid} />
            <stop offset="100%" stopColor={sw.lo} />
          </radialGradient>
        </defs>
        <ellipse cx="24" cy="41" rx="14" ry="3.2" fill="rgba(62,46,30,0.14)" />
        <rect
          x="8"
          y="9"
          width="32"
          height="29"
          rx="12"
          fill={`url(#${gradId})`}
          stroke="#FFFFFF"
          strokeWidth="1.6"
        />
        <path
          d="M 15 15 C 18 12, 24 12, 28 13"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.8"
        />
        <rect x="14" y="18" width="20" height="11" rx="5" fill="#1F1B17" />
        <circle cx="19" cy="23.5" r="2" fill="#38F2D6" />
        <circle cx="29" cy="23.5" r="2" fill="#38F2D6" />
      </svg>
    );
  }

  if (item.category === "visor") {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11">
        <rect
          x="5"
          y="13"
          width="38"
          height="22"
          rx="10"
          fill="#26211D"
          stroke="#D8CBB8"
          strokeWidth="1.8"
        />
        {item.value === "standard" && (
          <>
            <circle cx="17" cy="24" r="4" fill="#38F2D6" />
            <circle cx="31" cy="24" r="4" fill="#38F2D6" />
            <circle cx="15.8" cy="22.8" r="1.3" fill="#FFFFFF" />
            <circle cx="29.8" cy="22.8" r="1.3" fill="#FFFFFF" />
          </>
        )}
        {item.value === "cyber-visor" && (
          <rect x="11" y="21" width="26" height="6" rx="3" fill="#38BDF8" />
        )}
        {item.value === "pixel-heart" && (
          <g fill="#FB7185">
            <path d="M 17 29 C 17 29 12 25.5 12 22.5 C 12 20.5 13.8 19.3 15.3 20.3 C 16.2 20.9 17 22 17 22 C 17 22 17.8 20.9 18.7 20.3 C 20.2 19.3 22 20.5 22 22.5 C 22 25.5 17 29 17 29 Z" />
            <path d="M 31 29 C 31 29 26 25.5 26 22.5 C 26 20.5 27.8 19.3 29.3 20.3 C 30.2 20.9 31 22 31 22 C 31 22 31.8 20.9 32.7 20.3 C 34.2 19.3 36 20.5 36 22.5 C 36 25.5 31 29 31 29 Z" />
          </g>
        )}
        {item.value === "scanner" && (
          <>
            <line
              x1="10"
              y1="24"
              x2="38"
              y2="24"
              stroke="#34D399"
              strokeWidth="2"
              strokeOpacity="0.45"
            />
            <circle cx="18" cy="24" r="3.8" fill="#34D399" />
            <circle cx="30" cy="24" r="3.8" fill="#34D399" />
            <circle cx="18" cy="24" r="1.4" fill="#1F1B17" />
            <circle cx="30" cy="24" r="1.4" fill="#1F1B17" />
          </>
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11">
      {item.value === "antenna" && (
        <>
          <rect x="22" y="18" width="4" height="17" rx="2" fill="#4FD1E8" />
          <circle
            cx="24"
            cy="15"
            r="6"
            fill="#38F2D6"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <circle cx="22" cy="13" r="1.8" fill="#FFFFFF" opacity="0.85" />
        </>
      )}
      {item.value === "cat-ears" && (
        <>
          <path
            d="M 10 34 L 8 15 L 21 26 Z"
            fill="#AA80F9"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M 12 30 L 11 20 L 18 26 Z" fill="#FDA4AF" />
          <path
            d="M 38 34 L 40 15 L 27 26 Z"
            fill="#AA80F9"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M 36 30 L 37 20 L 30 26 Z" fill="#FDA4AF" />
        </>
      )}
      {item.value === "halo" && (
        <>
          <ellipse
            cx="24"
            cy="24"
            rx="15"
            ry="5.5"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="4.2"
          />
          <ellipse
            cx="24"
            cy="23.2"
            rx="13.5"
            ry="4.2"
            fill="none"
            stroke="#FEF3C7"
            strokeWidth="1.5"
          />
        </>
      )}
      {item.value === "crown" && (
        <>
          <path
            d="M 9 34 L 8 16 L 17 24 L 24 12 L 31 24 L 40 16 L 39 34 Z"
            fill="#F59E0B"
            stroke="#FEF3C7"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="26" r="2.6" fill="#FB7185" />
        </>
      )}
    </svg>
  );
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

  function buildCustomizationForItem(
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

  const previewCustomization = hoveredItem
    ? buildCustomizationForItem(draftCustomization, hoveredItem)
    : draftCustomization;

  const isDirty =
    draftName.trim() !== petName ||
    draftCustomization.chassis !== savedCustomization.chassis ||
    draftCustomization.visor !== savedCustomization.visor ||
    draftCustomization.accessory !== savedCustomization.accessory;

  const visibleItems =
    category === "all"
      ? SHOP_ITEMS
      : SHOP_ITEMS.filter((item) => item.category === category);

  function handleHover(item: ShopItem | null) {
    setHoveredItem(item);
    if (!onHoverPreviewChange) {
      return;
    }
    if (!item) {
      onHoverPreviewChange(null);
      return;
    }
    onHoverPreviewChange(buildCustomizationForItem(draftCustomization, item));
  }

  function handleSelectItem(item: ShopItem) {
    if (petXp < item.unlockXp) {
      return;
    }
    onDraftCustomizationChange(
      buildCustomizationForItem(draftCustomization, item)
    );
  }

  function isItemEquipped(item: ShopItem): boolean {
    return savedCustomization[item.category] === item.value;
  }

  function isItemSelected(item: ShopItem): boolean {
    return draftCustomization[item.category] === item.value;
  }

  return (
    <div className="space-y-4">
      {/* Boutique Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#1E1A16]">
            <Palette className="h-4 w-4 text-teal-600" aria-hidden="true" />
            <span>TomoGear Studio Boutique</span>
          </h3>
          <p className="text-xs text-[#786E62]">
            Hover gear to live-preview on the pedestal, then equip &amp; save.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-xs font-semibold text-amber-900">
          <Zap className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
          <span>{petXp} XP Balance</span>
        </span>
      </div>

      {/* Split Layout: Sticky Pedestal Stage + Storefront Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Sticky Live Studio Pedestal Preview */}
        <form
          onSubmit={onSave}
          className="flex flex-col justify-between rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-4 shadow-[0_12px_30px_-10px_rgba(62,46,30,0.09)] lg:sticky lg:top-20 lg:col-span-5 lg:self-start"
        >
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-teal-700 uppercase">
                Live Studio Stage
              </span>
              {hoveredItem ? (
                <span className="rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 font-mono text-[10px] font-medium text-teal-800">
                  Preview: {hoveredItem.name}
                </span>
              ) : (
                <span className="rounded-full border border-[#E6DDD0] bg-[#F6F0E6] px-2 py-0.5 font-mono text-[10px] text-[#786E62]">
                  {isDirty ? "Unsaved Draft" : "Active Look"}
                </span>
              )}
            </div>

            <div className="relative flex items-center justify-center overflow-hidden rounded-2xl border border-[#EAE1D3] bg-gradient-to-b from-[#FFFDF9] via-[#FAF4EA] to-[#EFE5D5] py-4">
              <RobotPet
                stage={stage}
                emotion={emotion}
                name={draftName.trim() || petName}
                size="md"
                customization={previewCustomization}
                showPedestal
              />
            </div>

            {/* Active Loadout Summary Chips */}
            <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-xl border border-[#EAE1D3] bg-[#FBF8F3] px-2 py-1.5">
                <p className="font-mono text-[9px] font-semibold text-[#786E62] uppercase">
                  Chassis
                </p>
                <p className="truncate text-[11px] font-semibold text-[#1E1A16] capitalize">
                  {previewCustomization.chassis}
                </p>
              </div>
              <div className="rounded-xl border border-[#EAE1D3] bg-[#FBF8F3] px-2 py-1.5">
                <p className="font-mono text-[9px] font-semibold text-[#786E62] uppercase">
                  Visor
                </p>
                <p className="truncate text-[11px] font-semibold text-[#1E1A16] capitalize">
                  {previewCustomization.visor.replace("-", " ")}
                </p>
              </div>
              <div className="rounded-xl border border-[#EAE1D3] bg-[#FBF8F3] px-2 py-1.5">
                <p className="font-mono text-[9px] font-semibold text-[#786E62] uppercase">
                  Headgear
                </p>
                <p className="truncate text-[11px] font-semibold text-[#1E1A16] capitalize">
                  {previewCustomization.accessory.replace("-", " ")}
                </p>
              </div>
            </div>

            {/* Rename Field */}
            <div className="mt-3.5">
              <label
                htmlFor="pet-rename-input"
                className="mb-1.5 block font-mono text-[11px] font-semibold tracking-wider text-[#4A4238] uppercase"
              >
                Companion Name
              </label>
              <input
                id="pet-rename-input"
                type="text"
                maxLength={24}
                value={draftName}
                onChange={(e) => onDraftNameChange(e.target.value)}
                disabled={saving}
                placeholder="Companion name..."
                className="w-full rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] px-3 py-2 text-sm font-medium text-[#1E1A16] placeholder-[#9C8F7E] transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900"
              >
                {error}
              </p>
            )}
            {notice && (
              <p
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900"
              >
                {notice}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onReset}
                disabled={saving || !isDirty}
                title="Revert unsaved look changes"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] px-3 py-2.5 text-xs font-semibold text-[#4A4238] transition hover:border-[#CBBBA6] hover:bg-[#F3ECE1] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-500 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_-8px_rgba(13,148,136,0.45)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Equipping...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Equip &amp; Save Look</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Right: Category Filter Pills & Bento Item Cards */}
        <div className="space-y-3 lg:col-span-7">
          {/* Category Filter Bar */}
          <div
            role="tablist"
            aria-label="Shop gear categories"
            className="grid grid-cols-4 gap-1 rounded-2xl border border-[#E6DDD0] bg-[#F3ECE1] p-1"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={`rounded-xl px-2 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border border-[#E6DDD0] bg-white text-[#1E1A16] shadow-sm"
                      : "text-[#786E62] hover:text-[#1E1A16]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Collectible Item Bento Grid */}
          <div
            onMouseLeave={() => handleHover(null)}
            className="grid max-h-[430px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2"
          >
            {visibleItems.map((item) => {
              const unlocked = petXp >= item.unlockXp;
              const equipped = isItemEquipped(item);
              const selected = isItemSelected(item);

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!unlocked}
                  onMouseEnter={() => handleHover(item)}
                  onFocus={() => handleHover(item)}
                  onBlur={() => handleHover(null)}
                  onClick={() => handleSelectItem(item)}
                  className={`group relative flex flex-col justify-between rounded-2xl border p-3 text-left transition-all ${
                    !unlocked
                      ? "cursor-not-allowed border-[#EAE1D3] bg-[#F5EFE6]/75 opacity-80"
                      : selected && !equipped
                        ? "border-teal-500 bg-teal-50/75 shadow-[0_8px_20px_-8px_rgba(13,148,136,0.25)] ring-2 ring-teal-400/35"
                        : equipped
                          ? "border-emerald-400 bg-emerald-50/75 ring-1 ring-emerald-300/60"
                          : "border-[#E6DDD0] bg-white hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-[0_10px_24px_-8px_rgba(62,46,30,0.12)]"
                  }`}
                >
                  <div className="mb-2.5 flex items-start justify-between gap-2">
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider uppercase ${RARITY_STYLES[item.rarity]}`}
                    >
                      {item.rarity}
                    </span>

                    {equipped ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[9px] font-semibold text-emerald-800">
                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        EQUIPPED
                      </span>
                    ) : selected ? (
                      <span className="rounded-full bg-teal-100 px-2 py-0.5 font-mono text-[9px] font-semibold text-teal-800">
                        PREVIEWING
                      </span>
                    ) : !unlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[9px] font-semibold text-amber-900">
                        <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                        {item.unlockXp} XP
                      </span>
                    ) : (
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 font-mono text-[9px] font-semibold text-[#4A4238]">
                        {item.unlockXp === 0 ? "FREE" : `${item.unlockXp} XP`}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#EAE1D3] bg-[#FBF8F3] transition group-hover:border-teal-200">
                      <ShopItemThumbnail item={item} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#1E1A16]">
                        {item.name}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#786E62]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TomoGearShop;
