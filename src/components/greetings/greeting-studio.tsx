"use client";
/* eslint-disable @next/next/no-img-element -- Local uploaded photos use temporary blob URLs. */

import {
  type ChangeEvent,
  type CSSProperties,
  type PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import html2canvas from "html2canvas";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  CARD_ASPECTS,
  GREETING_TEMPLATES,
  TEMPLATE_CATEGORIES,
  type CardAspect,
  type CardComposition,
  type CardOrnament,
  type CardTemplate,
  type TemplateCategory,
} from "@/lib/greetings/templates";

type LayerKind = "sticker" | "photo";
type PhotoFrame =
  | "circle"
  | "oval"
  | "square"
  | "rounded"
  | "heart"
  | "polaroid"
  | "diamond"
  | "hexagon"
  | "luxury"
  | "floral"
  | "vintage"
  | "custom";
type PhotoRole = (typeof PHOTO_ROLES)[number];
type PhotoLayout = (typeof PHOTO_LAYOUTS)[number]["id"];
type StickerLayer = {
  id: string;
  kind: LayerKind;
  label: string;
  content: string;
  assetId?: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
  z: number;
  zoom: number;
  cropX: number;
  cropY: number;
  frame: PhotoFrame;
  locked: boolean;
  hidden: boolean;
  opacity: number;
  brightness: number;
  contrast: number;
  saturation: number;
  grayscale: boolean;
  sepia: boolean;
  blur: number;
  shadow: boolean;
  glow: boolean;
  borderColor: string;
  borderWidth: number;
  cornerRadius: number;
};
type PhotoAsset = {
  id: string;
  label: string;
  content: string;
  role: PhotoRole;
  size: number;
};
type DesignState = {
  recipient: string;
  sender: string;
  message: string;
  templateId: string;
  font: string;
  fontSize: number;
  fontWeight: number;
  letterSpacing: number;
  lineHeight: number;
  textOpacity: number;
  textColor: string;
  alignment: "left" | "center" | "right";
  textEffect: "none" | "shadow" | "glow" | "outline" | "gradient";
  aspect: CardAspect;
  backgroundMode: "template" | "solid" | "midnight" | "sunset";
  backgroundColor: string;
  backgroundOpacity: number;
  zoom: number;
  elements: StickerLayer[];
};
type SavedDesign = { id: string; name: string; design: DesignState };
type Resolution = { label: string; scale: number };

const PHOTO_ROLES = [
  "General",
  "Sender",
  "Receiver",
  "Couple",
  "Friends",
  "Family",
  "Decorative",
] as const;
const PHOTO_LAYOUTS = [
  { id: "free", label: "Free placement" },
  { id: "template", label: "Template-aware" },
  { id: "side-by-side", label: "Sender & receiver" },
  { id: "couple", label: "Couple" },
  { id: "friends", label: "Friends collage" },
  { id: "family", label: "Family collage" },
  { id: "single", label: "Single portrait" },
  { id: "three", label: "Three-photo row" },
  { id: "four", label: "Four-photo grid" },
  { id: "six", label: "Six-photo collage" },
  { id: "polaroid-wall", label: "Polaroid memory wall" },
  { id: "scrapbook", label: "Scrapbook" },
] as const;
const PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const MAX_PHOTOS = 6;

const STORAGE_DRAFT = "hello2027-wishstudio-draft-v2";
const STORAGE_FAVORITES = "hello2027-wishstudio-favorites-v2";
const STORAGE_RECENTS = "hello2027-wishstudio-recents-v2";
const STORAGE_DESIGNS = "hello2027-wishstudio-designs-v2";
const STORAGE_STUDIO_PREFERENCES = "hello2027-wishstudio-preferences-v2";
const HISTORY_LIMIT = 40;
const DEFAULT_MESSAGE =
  "May this new year bring happiness, success and endless opportunities.";

const FONTS = [
  { value: "serif", label: "Classic Serif", css: 'Georgia, "Times New Roman", serif' },
  { value: "sans", label: "Modern Sans", css: 'var(--font-body), Arial, sans-serif' },
  { value: "display", label: "Orbitron Display", css: 'var(--font-display), Arial, sans-serif' },
  { value: "script", label: "Soft Script", css: '"Segoe Script", "Brush Script MT", cursive' },
];

const RESOLUTIONS: Resolution[] = [
  { label: "Standard · 1×", scale: 1 },
  { label: "High · 2×", scale: 2 },
  { label: "Ultra · 4×", scale: 4 },
];

const STICKER_GROUPS = [
  {
    name: "Celebration",
    items: [
      { icon: "🎆", label: "Fireworks" },
      { icon: "🎇", label: "Sparkler" },
      { icon: "🎉", label: "Party popper" },
      { icon: "🎊", label: "Confetti" },
      { icon: "🥂", label: "Champagne toast" },
      { icon: "🎈", label: "Balloon" },
    ],
  },
  {
    name: "Decorative",
    items: [
      { icon: "✦", label: "Star" },
      { icon: "✨", label: "Sparkles" },
      { icon: "❄", label: "Snowflake" },
      { icon: "🌸", label: "Flower" },
      { icon: "♥", label: "Heart" },
      { icon: "🎁", label: "Gift" },
    ],
  },
];

const DEFAULT_DESIGN: DesignState = {
  recipient: "",
  sender: "",
  message: DEFAULT_MESSAGE,
  templateId: "royal",
  font: "serif",
  fontSize: 18,
  fontWeight: 400,
  letterSpacing: 0,
  lineHeight: 1.55,
  textOpacity: 100,
  textColor: "#fff8ef",
  alignment: "center",
  textEffect: "none",
  aspect: "portrait",
  backgroundMode: "template",
  backgroundColor: "#121225",
  backgroundOpacity: 100,
  zoom: 100,
  elements: [],
};

const FONT_MAP = new Map(FONTS.map((font) => [font.value, font.css]));
const STICKER_LABELS = new Map(
  STICKER_GROUPS.flatMap((group) => group.items.map((item) => [item.icon, item.label] as const)),
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function cleanText(value: unknown, max: number, fallback: string) {
  return typeof value === "string" ? value.slice(0, max) : fallback;
}

function normalizeDesign(value: unknown): DesignState | null {
  if (!isRecord(value)) return null;
  const templateId =
    typeof value.templateId === "string" &&
    GREETING_TEMPLATES.some((template) => template.id === value.templateId)
      ? value.templateId
      : DEFAULT_DESIGN.templateId;
  const aspect = CARD_ASPECTS.some((item) => item.id === value.aspect)
    ? (value.aspect as CardAspect)
    : DEFAULT_DESIGN.aspect;
  const elements: StickerLayer[] = Array.isArray(value.elements)
    ? value.elements
        .filter(
          (item): item is Record<string, unknown> =>
            isRecord(item) &&
            item.kind === "sticker" &&
            typeof item.content === "string" &&
            STICKER_LABELS.has(item.content),
        )
        .slice(0, 20)
        .map((item, index) => ({
          id: typeof item.id === "string" ? item.id.slice(0, 80) : `shared-${index}`,
          kind: "sticker",
          label: STICKER_LABELS.get(item.content as string) ?? "Decoration",
          content: item.content as string,
          x: typeof item.x === "number" ? clamp(item.x, 3, 97) : 50,
          y: typeof item.y === "number" ? clamp(item.y, 3, 97) : 30,
          size: typeof item.size === "number" ? clamp(item.size, 20, 84) : 34,
          rotation: typeof item.rotation === "number" ? clamp(item.rotation, -180, 180) : 0,
          z: typeof item.z === "number" ? clamp(item.z, 1, 25) : index + 1,
          zoom: 1,
          cropX: 50,
          cropY: 50,
          frame: "rounded",
          locked: typeof item.locked === "boolean" ? item.locked : false,
          hidden: typeof item.hidden === "boolean" ? item.hidden : false,
          opacity: typeof item.opacity === "number" ? clamp(item.opacity, 0, 100) : 100,
          brightness: typeof item.brightness === "number" ? clamp(item.brightness, 50, 150) : 100,
          contrast: typeof item.contrast === "number" ? clamp(item.contrast, 50, 150) : 100,
          saturation: typeof item.saturation === "number" ? clamp(item.saturation, 0, 200) : 100,
          grayscale: typeof item.grayscale === "boolean" ? item.grayscale : false,
          sepia: typeof item.sepia === "boolean" ? item.sepia : false,
          blur: typeof item.blur === "number" ? clamp(item.blur, 0, 8) : 0,
          shadow: typeof item.shadow === "boolean" ? item.shadow : false,
          glow: typeof item.glow === "boolean" ? item.glow : false,
          borderColor: typeof item.borderColor === "string" && /^#[\da-f]{6}$/i.test(item.borderColor) ? item.borderColor : "#e8c66a",
          borderWidth: typeof item.borderWidth === "number" ? clamp(item.borderWidth, 0, 12) : 3,
          cornerRadius: typeof item.cornerRadius === "number" ? clamp(item.cornerRadius, 0, 50) : 16,
        }))
    : [];
  const mode = ["template", "solid", "midnight", "sunset"].includes(
    String(value.backgroundMode),
  )
    ? (value.backgroundMode as DesignState["backgroundMode"])
    : DEFAULT_DESIGN.backgroundMode;

  return {
    ...DEFAULT_DESIGN,
    recipient: cleanText(value.recipient, 60, ""),
    sender: cleanText(value.sender, 60, ""),
    message: cleanText(value.message, 280, DEFAULT_MESSAGE),
    templateId,
    font: typeof value.font === "string" && FONT_MAP.has(value.font) ? value.font : DEFAULT_DESIGN.font,
    fontSize: typeof value.fontSize === "number" ? clamp(value.fontSize, 12, 38) : DEFAULT_DESIGN.fontSize,
    fontWeight: typeof value.fontWeight === "number" ? clamp(value.fontWeight, 300, 800) : DEFAULT_DESIGN.fontWeight,
    letterSpacing: typeof value.letterSpacing === "number" ? clamp(value.letterSpacing, -1, 8) : DEFAULT_DESIGN.letterSpacing,
    lineHeight: typeof value.lineHeight === "number" ? clamp(value.lineHeight, 1.1, 2) : DEFAULT_DESIGN.lineHeight,
    textOpacity: typeof value.textOpacity === "number" ? clamp(value.textOpacity, 25, 100) : DEFAULT_DESIGN.textOpacity,
    textColor: typeof value.textColor === "string" && /^#[\da-f]{6}$/i.test(value.textColor) ? value.textColor : DEFAULT_DESIGN.textColor,
    alignment: ["left", "center", "right"].includes(String(value.alignment)) ? (value.alignment as DesignState["alignment"]) : DEFAULT_DESIGN.alignment,
    textEffect: ["none", "shadow", "glow", "outline", "gradient"].includes(String(value.textEffect)) ? (value.textEffect as DesignState["textEffect"]) : DEFAULT_DESIGN.textEffect,
    aspect,
    backgroundMode: mode,
    backgroundColor: typeof value.backgroundColor === "string" && /^#[\da-f]{6}$/i.test(value.backgroundColor) ? value.backgroundColor : DEFAULT_DESIGN.backgroundColor,
    backgroundOpacity: typeof value.backgroundOpacity === "number" ? clamp(value.backgroundOpacity, 20, 100) : DEFAULT_DESIGN.backgroundOpacity,
    zoom: typeof value.zoom === "number" ? clamp(value.zoom, 70, 130) : DEFAULT_DESIGN.zoom,
    elements,
  };
}

function safeSavedDesigns(value: unknown): SavedDesign[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => isRecord(item) && typeof item.name === "string")
    .slice(0, 12)
    .flatMap((item, index) => {
      const design = normalizeDesign(item.design);
      return design
        ? [{ id: typeof item.id === "string" ? item.id : `saved-${index}`, name: item.name.slice(0, 50), design }]
        : [];
    });
}

function encodeShareDesign(design: DesignState) {
  const shareable = {
    ...design,
    elements: design.elements.filter((layer) => layer.kind === "sticker"),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(shareable));
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeShareDesign(value: string) {
  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return normalizeDesign(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

function CardArtwork({
  type,
  animated,
  composition,
}: {
  type: CardOrnament;
  animated: boolean;
  composition: CardComposition;
}) {
  const float = animated ? "animate-float" : "";
  const bigDecor = ["side-rail", "asymmetric", "horizon"].includes(composition);

  if (type === "fireworks" || type === "city") {
    return (
      <svg className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-65" viewBox="0 0 540 675" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth="1.5" opacity=".8">
          <path d="M92 154v-50m0 100v-50m-50 0h50m50 0H92m-35-35 35 35m35 35-35-35m0 0 35-35m-70 70 35-35" />
          <path d="M436 202v-37m0 74v-37m-37 0h37m37 0h-37m-26-26 26 26m26 26-26-26m0 0 26-26m-52 52 26-26" />
          {type === "city" && <path d="M0 575h54v-72h32v39h31V456h36v-45h43v98h30v-64h39v-46h43v108h31v-72h41v-35h36v72h48v104H0z" fill="#060a14" opacity=".75" />}
        </g>
        <circle cx="92" cy="154" r="3" fill="currentColor" className={float} />
        <circle cx="436" cy="202" r="3" fill="currentColor" className={float} />
      </svg>
    );
  }

  if (type === "petals" || type === "mandala" || type === "heart") {
    return (
      <svg className="pointer-events-none absolute -right-10 -top-8 z-[1] h-56 w-56 opacity-35" viewBox="0 0 220 220" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth="1.2">
          <circle cx="110" cy="110" r="22" />
          <circle cx="110" cy="110" r="48" />
          <circle cx="110" cy="110" r="76" strokeDasharray={type === "mandala" ? "2 4" : "1 8"} />
          <path d="M110 22c18 22 18 42 0 60-18-18-18-38 0-60Zm0 116c18 18 18 38 0 60-18-22-18-42 0-60ZM22 110c22-18 42-18 60 0-18 18-38 18-60 0Zm116 0c18-18 38-18 60 0-22 18-42 18-60 0Z" />
          {type === "heart" && <path d="M110 154s-42-25-42-51c0-22 29-29 42-7 13-22 42-15 42 7 0 26-42 51-42 51Z" />}
        </g>
      </svg>
    );
  }

  if (type === "orbit" || type === "aurora") {
    return (
      <svg className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-45" viewBox="0 0 540 675" fill="none" aria-hidden="true">
        <ellipse cx="270" cy="310" rx="205" ry="78" transform="rotate(-28 270 310)" stroke="currentColor" />
        <ellipse cx="270" cy="310" rx="205" ry="78" transform="rotate(35 270 310)" stroke="currentColor" />
        <circle cx="270" cy="310" r="75" fill="url(#studio-orbit-glow)" />
        {type === "aurora" && <path d="M0 180C130 60 300 290 540 85v130C340 390 160 185 0 335V180Z" fill="currentColor" fillOpacity=".12" />}
        <defs>
          <radialGradient id="studio-orbit-glow"><stop stopColor="currentColor" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></radialGradient>
        </defs>
      </svg>
    );
  }

  if (type === "snow") {
    return (
      <div className="pointer-events-none absolute inset-0 z-[1] opacity-35" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => (
          <span key={index} className={`absolute text-white ${float}`} style={{ left: `${(index * 37 + 8) % 95}%`, top: `${(index * 61 + 5) % 92}%`, fontSize: `${10 + (index % 4) * 4}px`, animationDelay: `${index * -0.3}s` }}>✳</span>
        ))}
      </div>
    );
  }

  if (type === "confetti") {
    const colors = ["#ffd166", "#f472b6", "#67e8f9", "#c4b5fd", "#a3e635"];
    return (
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden opacity-65" aria-hidden="true">
        {Array.from({ length: 32 }, (_, index) => (
          <span key={index} className={`absolute h-2 w-1 rounded-full ${float}`} style={{ left: `${(index * 29 + 4) % 98}%`, top: `${(index * 43 + 3) % 95}%`, backgroundColor: colors[index % colors.length], transform: `rotate(${index * 31}deg)`, animationDelay: `${index * -0.2}s` }} />
        ))}
      </div>
    );
  }

  if (type === "lights" || type === "lantern") {
    return (
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden="true">
        {Array.from({ length: 10 }, (_, index) => (
          <span key={index} className={`absolute rounded-full blur-xl ${animated ? "animate-pulse" : ""}`} style={{ left: `${(index * 41 + 4) % 90}%`, top: `${(index * 31 + 8) % 90}%`, width: `${22 + (index % 3) * 18}px`, height: `${22 + (index % 3) * 18}px`, background: index % 2 ? "rgba(255,217,145,.24)" : "rgba(255,166,130,.2)", animationDelay: `${index * 0.25}s` }} />
        ))}
        {type === "lantern" && <div className={`absolute bottom-[18%] left-[12%] text-4xl opacity-60 ${float}`}>🏮</div>}
      </div>
    );
  }

  if (type === "watercolor") {
    return (
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden opacity-30 blur-2xl" aria-hidden="true">
        <span className="absolute -left-10 top-12 h-48 w-48 rounded-full bg-fuchsia-400/40" />
        <span className="absolute right-0 top-1/3 h-56 w-40 rounded-full bg-amber-300/40" />
        <span className="absolute bottom-0 left-1/3 h-40 w-56 rounded-full bg-cyan-300/35" />
      </div>
    );
  }

  if (type === "mountain" || type === "horizon") {
    return (
      <svg className={`pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-1/2 w-full ${bigDecor ? "opacity-55" : "opacity-40"}`} viewBox="0 0 540 300" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 208 90 125l52 48 98-112 83 108 69-65 148 116v80H0z" fill="currentColor" fillOpacity=".16" />
        <path d="m0 244 112-82 96 65 116-89 95 75 78-49 43 23v113H0z" fill="currentColor" fillOpacity=".25" />
        <path d="M0 266c112-34 180 22 276-4 86-24 154-8 264-42v80H0z" fill="currentColor" fillOpacity=".3" />
      </svg>
    );
  }

  if (type === "ribbon") {
    return (
      <div className="pointer-events-none absolute -right-10 top-[18%] z-[1] w-48 rotate-[35deg] border-y border-white/25 bg-white/10 py-3 text-center text-[10px] uppercase tracking-[.34em] text-white/75">A fresh beginning</div>
    );
  }

  if (type === "geometry") {
    return (
      <svg className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-35" viewBox="0 0 540 675" fill="none" aria-hidden="true">
        <path d="M270 65 490 190v255L270 570 50 445V190L270 65Z" stroke="currentColor" />
        <path d="M270 112 450 215v205L270 523 90 420V215l180-103Z" stroke="currentColor" strokeDasharray="3 7" />
        <circle cx="270" cy="337" r="86" stroke="currentColor" />
      </svg>
    );
  }

  if (type === "lines") {
    return (
      <div className="pointer-events-none absolute inset-0 z-[1] opacity-30" aria-hidden="true" style={{ backgroundImage: "linear-gradient(135deg, transparent 48%, rgba(255,255,255,.2) 49%, transparent 50%), radial-gradient(circle at 50% 15%, rgba(255,255,255,.18), transparent 22%)" }} />
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-[1] opacity-45" aria-hidden="true">
      {Array.from({ length: 30 }, (_, index) => (
        <span key={index} className={`absolute rounded-full bg-white ${animated ? "animate-pulse" : ""}`} style={{ left: `${(index * 43 + 6) % 96}%`, top: `${(index * 67 + 7) % 92}%`, width: `${index % 5 === 0 ? 3 : 1}px`, height: `${index % 5 === 0 ? 3 : 1}px`, animationDelay: `${index * -0.28}s` }} />
      ))}
    </div>
  );
}

function compositionClasses(composition: CardComposition) {
  switch (composition) {
    case "split": return "items-start justify-end pb-[12%] text-left";
    case "seal": return "items-center justify-center pt-10 text-center";
    case "editorial": return "items-start justify-center pl-[8%] text-left";
    case "ribbon": return "items-center justify-center pt-[8%] text-center";
    case "side-rail": return "items-start justify-center pl-[12%] text-left";
    case "portrait": return "items-center justify-center pt-[8%] text-center";
    case "stacked": return "items-center justify-center text-center";
    case "asymmetric": return "items-end justify-end pb-[10%] text-right";
    case "horizon": return "items-center justify-end pb-[12%] text-center";
    default: return "items-center justify-center text-center";
  }
}

function photoFrameShape(frame: PhotoFrame, cornerRadius: number): CSSProperties {
  switch (frame) {
    case "circle":
      return { borderRadius: "50%" };
    case "oval":
      return { borderRadius: "50% / 38%" };
    case "rounded":
    case "custom":
      return { borderRadius: `${cornerRadius}px` };
    case "heart":
      return { clipPath: "polygon(50% 96%, 5% 55%, 2% 36%, 10% 18%, 26% 10%, 40% 15%, 50% 28%, 60% 15%, 74% 10%, 90% 18%, 98% 36%, 95% 55%)" };
    case "diamond":
      return { clipPath: "polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)" };
    case "hexagon":
      return { clipPath: "polygon(25% 3%, 75% 3%, 98% 50%, 75% 97%, 25% 97%, 2% 50%)" };
    default:
      return {};
  }
}

function photoFrameDecoration(layer: StickerLayer): CSSProperties {
  const width = `${layer.borderWidth}px`;
  switch (layer.frame) {
    case "polaroid":
      return { border: `${width} solid ${layer.borderColor}`, background: "#fff4df", padding: "4% 4% 18%", boxShadow: "0 10px 24px rgba(0,0,0,.4)" };
    case "luxury":
      return { border: `${width} solid ${layer.borderColor}`, boxShadow: `0 0 0 2px rgba(255,255,255,.25), 0 0 22px ${layer.borderColor}88` };
    case "floral":
      return { border: `${width} solid ${layer.borderColor}`, boxShadow: "0 0 0 3px rgba(255,218,229,.5), 0 8px 22px rgba(0,0,0,.3)" };
    case "vintage":
      return { border: `${width} solid ${layer.borderColor}`, boxShadow: "0 4px 16px rgba(42,25,12,.55)" };
    default:
      return { border: `${width} solid ${layer.borderColor}`, boxShadow: layer.shadow ? "0 10px 24px rgba(0,0,0,.45)" : layer.glow ? `0 0 22px ${layer.borderColor}aa` : undefined };
  }
}

function tracePhotoFrame(
  context: CanvasRenderingContext2D,
  frame: PhotoFrame,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  switch (frame) {
    case "circle":
      context.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
      break;
    case "oval":
      context.ellipse(x + width / 2, y + height / 2, width / 2, height * 0.38, 0, 0, Math.PI * 2);
      break;
    case "rounded":
    case "custom":
      context.roundRect(x, y, width, height, Math.min(radius, width / 2, height / 2));
      break;
    case "heart":
      context.moveTo(x + width * 0.5, y + height * 0.96);
      context.bezierCurveTo(x + width * 0.43, y + height * 0.88, x + width * 0.03, y + height * 0.59, x + width * 0.03, y + height * 0.36);
      context.bezierCurveTo(x + width * 0.03, y + height * 0.1, x + width * 0.34, y + height * 0.02, x + width * 0.5, y + height * 0.29);
      context.bezierCurveTo(x + width * 0.66, y + height * 0.02, x + width * 0.97, y + height * 0.1, x + width * 0.97, y + height * 0.36);
      context.bezierCurveTo(x + width * 0.97, y + height * 0.59, x + width * 0.57, y + height * 0.88, x + width * 0.5, y + height * 0.96);
      context.closePath();
      break;
    case "diamond":
      context.moveTo(x + width / 2, y);
      context.lineTo(x + width, y + height / 2);
      context.lineTo(x + width / 2, y + height);
      context.lineTo(x, y + height / 2);
      context.closePath();
      break;
    case "hexagon":
      context.moveTo(x + width * 0.25, y);
      context.lineTo(x + width * 0.75, y);
      context.lineTo(x + width, y + height / 2);
      context.lineTo(x + width * 0.75, y + height);
      context.lineTo(x + width * 0.25, y + height);
      context.lineTo(x, y + height / 2);
      context.closePath();
      break;
    default:
      context.rect(x, y, width, height);
  }
}

function drawPhotoCover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  zoom: number,
  cropX: number,
  cropY: number,
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sourceWidth = Math.min(image.naturalWidth, width / scale / zoom);
  const sourceHeight = Math.min(image.naturalHeight, height / scale / zoom);
  const sourceX = (image.naturalWidth - sourceWidth) * cropX / 100;
  const sourceY = (image.naturalHeight - sourceHeight) * cropY / 100;
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
}

function renderPhotoForExport(
  layer: HTMLElement,
  image: HTMLImageElement,
  resolutionScale: number,
) {
  const frameElement = layer.firstElementChild as HTMLElement | null;
  const width = frameElement?.offsetWidth ?? 0;
  const height = frameElement?.offsetHeight ?? 0;
  if (!frameElement || width < 1 || height < 1 || image.naturalWidth < 1) {
    throw new Error(`Could not prepare photo layer ${image.alt} for export.`);
  }
  const canvas = layer.ownerDocument.createElement("canvas");
  canvas.width = Math.ceil(width * resolutionScale);
  canvas.height = Math.ceil(height * resolutionScale);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.style.display = "block";
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas photo rendering is unavailable.");
  context.scale(resolutionScale, resolutionScale);

  const layerValue = (name: string, fallback: number) => {
    const value = Number(layer.dataset[name]);
    return Number.isFinite(value) ? value : fallback;
  };
  const frame = (layer.dataset.photoFrame ?? "square") as PhotoFrame;
  const borderWidth = clamp(layerValue("photoBorderWidth", 3), 0, 12);
  const borderColor = layer.dataset.photoBorderColor ?? "#e8c66a";
  const radius = clamp(layerValue("photoCornerRadius", 16), 0, 50);
  const imageZoom = clamp(layerValue("photoZoom", 1), 1, 2.5);
  const cropX = clamp(layerValue("photoCropX", 50), 0, 100);
  const cropY = clamp(layerValue("photoCropY", 50), 0, 100);
  const brightness = clamp(layerValue("photoBrightness", 100), 50, 150);
  const contrast = clamp(layerValue("photoContrast", 100), 50, 150);
  const saturation = clamp(layerValue("photoSaturation", 100), 0, 200);
  const blur = clamp(layerValue("photoBlur", 0), 0, 8);
  const filters = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)${layer.dataset.photoGrayscale === "true" ? " grayscale(100%)" : ""}${layer.dataset.photoSepia === "true" ? " sepia(100%)" : ""}${blur > 0 ? ` blur(${blur}px)` : ""}`;
  if (frame === "polaroid") {
    context.fillStyle = "#fff4df";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = borderColor;
    context.lineWidth = borderWidth;
    context.strokeRect(borderWidth / 2, borderWidth / 2, width - borderWidth, height - borderWidth);
    context.save();
    context.filter = filters;
    drawPhotoCover(context, image, width * 0.04, height * 0.04, width * 0.92, height * 0.72, imageZoom, cropX, cropY);
    context.restore();
    context.fillStyle = "#332516";
    context.textAlign = "center";
    context.font = `bold ${Math.max(8, Math.min(13, width * 0.055))}px Georgia, serif`;
    context.fillText(layer.dataset.photoLabel ?? "2027", width / 2, height * 0.94, width * 0.86);
  } else {
    const inset = borderWidth / 2;
    const innerWidth = Math.max(1, width - borderWidth);
    const innerHeight = Math.max(1, height - borderWidth);
    tracePhotoFrame(context, frame, inset, inset, innerWidth, innerHeight, radius);
    context.save();
    context.clip();
    context.filter = filters;
    drawPhotoCover(context, image, inset, inset, innerWidth, innerHeight, imageZoom, cropX, cropY);
    context.restore();
    tracePhotoFrame(context, frame, inset, inset, innerWidth, innerHeight, radius);
    context.save();
    context.strokeStyle = borderColor;
    context.lineWidth = borderWidth;
    if (layer.dataset.photoGlow === "true" || frame === "luxury") {
      context.shadowColor = borderColor;
      context.shadowBlur = 12;
    } else if (layer.dataset.photoShadow === "true") {
      context.shadowColor = "rgba(0,0,0,.55)";
      context.shadowBlur = 12;
    }
    if (borderWidth > 0) context.stroke();
    context.restore();
    if (frame === "floral") {
      context.font = `${Math.max(12, width * 0.14)}px serif`;
      context.fillText("✿", inset + 2, inset + Math.max(14, width * 0.16));
    }
  }
  frameElement.replaceChildren(canvas);
  frameElement.setAttribute("style", `width:100%; aspect-ratio:${frame === "polaroid" ? "4 / 5" : "1 / 1"}; overflow:visible; border:0; border-radius:0; clip-path:none; padding:0; background:transparent; box-shadow:none;`);
}

function templatePhotoPositions(composition: CardComposition) {
  switch (composition) {
    case "split":
    case "side-rail":
      return [{ x: 25, y: 50 }, { x: 75, y: 50 }];
    case "editorial":
      return [{ x: 22, y: 32 }, { x: 78, y: 68 }];
    case "asymmetric":
      return [{ x: 78, y: 28 }, { x: 22, y: 72 }];
    case "portrait":
      return [{ x: 50, y: 25 }, { x: 50, y: 77 }];
    case "horizon":
      return [{ x: 24, y: 68 }, { x: 50, y: 68 }, { x: 76, y: 68 }];
    default:
      return [{ x: 28, y: 35 }, { x: 72, y: 35 }, { x: 50, y: 72 }];
  }
}

type PhotoPlacement = { x: number; y: number; size?: number; rotation?: number; frame?: PhotoFrame };

function photoLayoutPositions(layout: PhotoLayout, composition: CardComposition): PhotoPlacement[] {
  switch (layout) {
    case "template":
      return templatePhotoPositions(composition);
    case "side-by-side":
    case "couple":
      return [{ x: 31, y: 50, size: 36 }, { x: 69, y: 50, size: 36 }];
    case "friends":
      return [{ x: 27, y: 30, size: 28 }, { x: 73, y: 30, size: 28 }, { x: 27, y: 70, size: 28 }, { x: 73, y: 70, size: 28 }];
    case "family":
      return [{ x: 50, y: 32, size: 30 }, { x: 23, y: 65, size: 25 }, { x: 50, y: 68, size: 25 }, { x: 77, y: 65, size: 25 }];
    case "single":
      return [{ x: 50, y: 48, size: 44 }];
    case "three":
      return [{ x: 20, y: 50, size: 27 }, { x: 50, y: 50, size: 27 }, { x: 80, y: 50, size: 27 }];
    case "four":
      return [{ x: 30, y: 32, size: 27 }, { x: 70, y: 32, size: 27 }, { x: 30, y: 68, size: 27 }, { x: 70, y: 68, size: 27 }];
    case "six":
      return [{ x: 18, y: 29, size: 21 }, { x: 50, y: 29, size: 21 }, { x: 82, y: 29, size: 21 }, { x: 18, y: 70, size: 21 }, { x: 50, y: 70, size: 21 }, { x: 82, y: 70, size: 21 }];
    case "polaroid-wall":
      return [{ x: 24, y: 30, size: 25, rotation: -7, frame: "polaroid" }, { x: 51, y: 25, size: 25, rotation: 4, frame: "polaroid" }, { x: 77, y: 33, size: 25, rotation: -3, frame: "polaroid" }, { x: 28, y: 69, size: 25, rotation: 3, frame: "polaroid" }, { x: 59, y: 70, size: 25, rotation: -5, frame: "polaroid" }];
    case "scrapbook":
      return [{ x: 24, y: 30, size: 28, rotation: -6, frame: "vintage" }, { x: 74, y: 34, size: 27, rotation: 5, frame: "floral" }, { x: 34, y: 70, size: 26, rotation: 4, frame: "floral" }, { x: 70, y: 70, size: 26, rotation: -4, frame: "vintage" }];
    default:
      return [];
  }
}

function createPhotoLayer(asset: PhotoAsset, z: number, position: PhotoPlacement): StickerLayer {
  return {
    id: crypto.randomUUID(),
    kind: "photo",
    label: asset.label,
    content: asset.content,
    assetId: asset.id,
    x: position.x,
    y: position.y,
    size: position.size ?? 28,
    rotation: position.rotation ?? 0,
    z,
    zoom: 1,
    cropX: 50,
    cropY: 50,
    frame: position.frame ?? "circle",
    locked: false,
    hidden: false,
    opacity: 100,
    brightness: 100,
    contrast: 100,
    saturation: 100,
    grayscale: false,
    sepia: false,
    blur: 0,
    shadow: true,
    glow: false,
    borderColor: "#e8c66a",
    borderWidth: 3,
    cornerRadius: 16,
  };
}

function effectStyle(effect: DesignState["textEffect"], color: string): CSSProperties {
  switch (effect) {
    case "shadow": return { textShadow: "0 3px 12px rgba(0,0,0,.7)" };
    case "glow": return { textShadow: `0 0 18px ${color}` };
    case "outline": return { WebkitTextStroke: `1px ${color}` };
    case "gradient": return {
      backgroundImage: `linear-gradient(90deg, ${color}, #fff, ${color})`,
      backgroundClip: "text",
      WebkitBackgroundClip: "text",
      color: "transparent",
    };
    default: return {};
  }
}

export function GreetingStudio() {
  const cardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<string | null>(null);
  const resizeRef = useRef<{ id: string; startX: number; startY: number; startSize: number; signX: number; signY: number } | null>(null);
  const activePointers = useRef(new Map<number, { id: string; x: number; y: number }>());
  const pinchRef = useRef<{ id: string; distance: number; size: number; pointers: [number, number] } | null>(null);
  const objectUrls = useRef(new Set<string>());
  const reducedMotion = useReducedMotion();
  const [design, setDesign] = useState<DesignState>(DEFAULT_DESIGN);
  const [undoStack, setUndoStack] = useState<DesignState[]>([]);
  const [redoStack, setRedoStack] = useState<DesignState[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentTemplates, setRecentTemplates] = useState<string[]>([]);
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  const [designName, setDesignName] = useState("My New Year card");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<TemplateCategory | "Favorites">("All");
  const [sortMode, setSortMode] = useState<"featured" | "name" | "recent">("featured");
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [photoAssets, setPhotoAssets] = useState<PhotoAsset[]>([]);
  const [photoRole, setPhotoRole] = useState<PhotoRole>("General");
  const [photoLayout, setPhotoLayout] = useState<PhotoLayout>("free");
  const [showPhotoPlaceholders, setShowPhotoPlaceholders] = useState(false);
  const [alignmentGuides, setAlignmentGuides] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });
  const [resolutionScale, setResolutionScale] = useState(3);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [tiltEnabled, setTiltEnabled] = useState(true);
  const [showEditor, setShowEditor] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [status, setStatus] = useState("");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [backgroundPhotoUrl, setBackgroundPhotoUrl] = useState<string | null>(null);

  const selectedTemplate =
    GREETING_TEMPLATES.find((item) => item.id === design.templateId) ??
    GREETING_TEMPLATES[0];
  const selectedLayer =
    design.elements.find((layer) => layer.id === selectedLayerId) ?? null;
  const canAnimate = animationsEnabled && !reducedMotion && !exporting;
  const filteredTemplates = useMemo(() => {
    let items = GREETING_TEMPLATES.filter((template) => {
      const matchesCategory =
        category === "All" ||
        (category === "Favorites"
          ? favorites.includes(template.id)
          : template.category === category);
      const searchTerm = search.trim().toLowerCase();
      const matchesSearch =
        !searchTerm ||
        `${template.name} ${template.category} ${template.descriptor}`
          .toLowerCase()
          .includes(searchTerm);
      return matchesCategory && matchesSearch;
    });
    if (sortMode === "name") {
      items = [...items].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === "recent") {
      items = [...items].sort((a, b) => {
        const aIndex = recentTemplates.indexOf(a.id);
        const bIndex = recentTemplates.indexOf(b.id);
        return (aIndex < 0 ? Number.MAX_SAFE_INTEGER : aIndex) -
          (bIndex < 0 ? Number.MAX_SAFE_INTEGER : bIndex);
      });
    }
    return items;
  }, [category, favorites, recentTemplates, search, sortMode]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const draft = localStorage.getItem(STORAGE_DRAFT);
        const restored = draft ? normalizeDesign(JSON.parse(draft)) : null;
        const shareValue = new URLSearchParams(window.location.search).get("card");
        const shared = shareValue ? decodeShareDesign(shareValue) : null;
        const query = new URLSearchParams(window.location.search);
        const oldLinkTemplate = query.get("template");
        const oldLink = query.has("to") || query.has("from") || query.has("message");
        const initial = shared ?? restored ?? DEFAULT_DESIGN;
        if (oldLink) {
          initial.recipient = cleanText(query.get("to"), 60, initial.recipient);
          initial.sender = cleanText(query.get("from"), 60, initial.sender);
          initial.message = cleanText(query.get("message"), 280, initial.message);
          if (GREETING_TEMPLATES.some((item) => item.id === oldLinkTemplate)) {
            initial.templateId = oldLinkTemplate ?? initial.templateId;
          }
        }
        setDesign(initial);
        const storedFavorites: unknown = JSON.parse(localStorage.getItem(STORAGE_FAVORITES) ?? "[]");
        setFavorites(Array.isArray(storedFavorites) ? storedFavorites.filter((id): id is string => typeof id === "string" && GREETING_TEMPLATES.some((item) => item.id === id)) : []);
        const storedRecents: unknown = JSON.parse(localStorage.getItem(STORAGE_RECENTS) ?? "[]");
        setRecentTemplates(Array.isArray(storedRecents) ? storedRecents.filter((id): id is string => typeof id === "string" && GREETING_TEMPLATES.some((item) => item.id === id)).slice(0, 12) : []);
        setSavedDesigns(safeSavedDesigns(JSON.parse(localStorage.getItem(STORAGE_DESIGNS) ?? "[]")));
        const preferences = JSON.parse(localStorage.getItem(STORAGE_STUDIO_PREFERENCES) ?? "{}") as Record<string, unknown>;
        if (typeof preferences.animationsEnabled === "boolean") setAnimationsEnabled(preferences.animationsEnabled);
        if (typeof preferences.tiltEnabled === "boolean") setTiltEnabled(preferences.tiltEnabled);
        if (typeof preferences.resolutionScale === "number") setResolutionScale(clamp(preferences.resolutionScale, 1, 4));
        if (restored && !shared) setSaveMessage("Draft restored from this browser.");
      } catch {
        setSaveMessage("Browser storage is unavailable; your design is only in this tab.");
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      try {
        const localDesign = {
          ...design,
          elements: design.elements.filter((layer) => layer.kind !== "photo"),
        };
        localStorage.setItem(STORAGE_DRAFT, JSON.stringify(localDesign));
        setSaveMessage("Auto-saved on this device.");
      } catch {
        setSaveMessage("Could not save this draft; browser storage may be full.");
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [design, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_FAVORITES, JSON.stringify(favorites));
      localStorage.setItem(STORAGE_RECENTS, JSON.stringify(recentTemplates));
      localStorage.setItem(STORAGE_DESIGNS, JSON.stringify(savedDesigns));
      localStorage.setItem(
        STORAGE_STUDIO_PREFERENCES,
        JSON.stringify({ animationsEnabled, tiltEnabled, resolutionScale }),
      );
    } catch (error) {
      console.error("Wish Studio preferences could not be saved", error);
      window.setTimeout(
        () => setSaveMessage("Some preferences could not be saved in browser storage."),
        0,
      );
    }
  }, [animationsEnabled, favorites, hydrated, recentTemplates, resolutionScale, savedDesigns, tiltEnabled]);

  useEffect(() => () => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current.clear();
  }, []);

  useEffect(() => {
    const referencedUrls = new Set([
      ...photoAssets.map((asset) => asset.content),
      ...design.elements.filter((layer) => layer.kind === "photo").map((layer) => layer.content),
      ...undoStack.flatMap((snapshot) => snapshot.elements.filter((layer) => layer.kind === "photo").map((layer) => layer.content)),
      ...redoStack.flatMap((snapshot) => snapshot.elements.filter((layer) => layer.kind === "photo").map((layer) => layer.content)),
      ...(backgroundPhotoUrl ? [backgroundPhotoUrl] : []),
    ]);
    objectUrls.current.forEach((url) => {
      if (!referencedUrls.has(url)) {
        URL.revokeObjectURL(url);
        objectUrls.current.delete(url);
      }
    });
  }, [backgroundPhotoUrl, design.elements, photoAssets, redoStack, undoStack]);

  function rememberDesign() {
    setUndoStack((history) => [...history.slice(-(HISTORY_LIMIT - 1)), design]);
    setRedoStack([]);
  }

  function updateDesign(patch: Partial<DesignState>) {
    rememberDesign();
    setDesign((previous) => ({ ...previous, ...patch }));
  }

  function undo() {
    const previous = undoStack.at(-1);
    if (!previous) return;
    setRedoStack([...redoStack.slice(-(HISTORY_LIMIT - 1)), design]);
    setDesign(previous);
    setUndoStack(undoStack.slice(0, -1));
  }

  function redo() {
    const next = redoStack.at(-1);
    if (!next) return;
    setUndoStack([...undoStack.slice(-(HISTORY_LIMIT - 1)), design]);
    setDesign(next);
    setRedoStack(redoStack.slice(0, -1));
  }

  function selectTemplate(template: CardTemplate) {
    updateDesign({
      templateId: template.id,
      backgroundMode: "template",
      textColor: template.text,
    });
    setRecentTemplates((items) => [template.id, ...items.filter((id) => id !== template.id)].slice(0, 12));
  }

  function toggleFavorite(id: string) {
    setFavorites((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [id, ...items],
    );
  }

  function surpriseMe() {
    const options = filteredTemplates.length ? filteredTemplates : GREETING_TEMPLATES;
    const next = options[Math.floor(Math.random() * options.length)];
    if (next) selectTemplate(next);
  }

  function randomizeDesign() {
    const template = GREETING_TEMPLATES[Math.floor(Math.random() * GREETING_TEMPLATES.length)];
    if (!template) return;
    selectTemplate(template);
    updateDesign({
      font: ["serif", "sans", "display", "script"][Math.floor(Math.random() * 4)],
      alignment: ["left", "center", "right"][Math.floor(Math.random() * 3)] as DesignState["alignment"],
      textEffect: ["none", "shadow", "glow"][Math.floor(Math.random() * 3)] as DesignState["textEffect"],
    });
  }

  function saveNamedDesign() {
    const cleaned = designName.trim().slice(0, 50);
    if (!cleaned) {
      setStatus("Give this design a name before saving.");
      return;
    }
    const snapshot = {
      ...design,
      elements: design.elements.filter((layer) => layer.kind !== "photo"),
    };
    const item = { id: crypto.randomUUID(), name: cleaned, design: snapshot };
    setSavedDesigns((items) => [item, ...items].slice(0, 12));
    setStatus(`“${cleaned}” saved in this browser.`);
  }

  function loadSavedDesign(item: SavedDesign) {
    rememberDesign();
    setDesign(normalizeDesign(item.design) ?? DEFAULT_DESIGN);
    setStatus(`Loaded “${item.name}”.`);
  }

  function duplicateSavedDesign(item: SavedDesign) {
    const duplicate = {
      ...item,
      id: crypto.randomUUID(),
      name: `${item.name} copy`.slice(0, 50),
      design: normalizeDesign(item.design) ?? DEFAULT_DESIGN,
    };
    setSavedDesigns((items) => [duplicate, ...items].slice(0, 12));
    setDesignName(duplicate.name);
    setStatus(`Duplicated “${item.name}”.`);
  }

  function restoreDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_DRAFT);
      const restored = raw ? normalizeDesign(JSON.parse(raw)) : null;
      if (!restored) {
        setStatus("No saved draft was found on this device.");
        return;
      }
      rememberDesign();
      setDesign(restored);
      setStatus("Your saved draft was restored.");
    } catch {
      setStatus("Could not restore the saved draft.");
    }
  }

  function resetDesign() {
    rememberDesign();
    setDesign({ ...DEFAULT_DESIGN });
    setBackgroundPhotoUrl(null);
    setSelectedLayerId(null);
    setStatus("Design reset to the original greeting.");
  }

  function addSticker(icon: string, label: string) {
    const nextZ = Math.max(0, ...design.elements.map((layer) => layer.z)) + 1;
    const layer: StickerLayer = {
      id: crypto.randomUUID(),
      kind: "sticker",
      label,
      content: icon,
      x: 50 + ((design.elements.length % 3) - 1) * 12,
      y: 24 + (design.elements.length % 4) * 12,
      size: 36,
      rotation: 0,
      z: nextZ,
      zoom: 1,
      cropX: 50,
      cropY: 50,
      frame: "rounded",
      locked: false,
      hidden: false,
      opacity: 100,
      brightness: 100,
      contrast: 100,
      saturation: 100,
      grayscale: false,
      sepia: false,
      blur: 0,
      shadow: false,
      glow: false,
      borderColor: "#e8c66a",
      borderWidth: 3,
      cornerRadius: 16,
    };
    updateDesign({ elements: [...design.elements, layer] });
    setSelectedLayerId(layer.id);
  }

  function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const valid = files.filter((file) => PHOTO_TYPES.has(file.type) && file.size <= MAX_PHOTO_BYTES);
    if (!valid.length) {
      setStatus("Choose PNG, JPG, WebP or AVIF images under 8 MB each.");
      event.target.value = "";
      return;
    }
    const slots = Math.max(0, MAX_PHOTOS - photoAssets.length);
    const selectedFiles = valid.slice(0, slots);
    if (!selectedFiles.length) {
      setStatus("The media library supports up to six uploaded photos. Remove one to add another.");
      event.target.value = "";
      return;
    }
    const assets = selectedFiles.map((file, index): PhotoAsset => {
      const content = URL.createObjectURL(file);
      objectUrls.current.add(content);
      return {
        id: crypto.randomUUID(),
        label: file.name.slice(0, 40) || `Photo ${photoAssets.length + index + 1}`,
        content,
        role: photoRole,
        size: file.size,
      };
    });
    const baseZ = Math.max(0, ...design.elements.map((layer) => layer.z));
    const suggestions = photoLayoutPositions(photoLayout, selectedTemplate.composition);
    const layers = assets.map((asset, index) => createPhotoLayer(
      asset,
      baseZ + index + 1,
      suggestions[index % Math.max(1, suggestions.length)] ?? {
        x: 50 + ((design.elements.filter((layer) => layer.kind === "photo").length + index) % 3 - 1) * 18,
        y: 42 + (index % 2) * 16,
      },
    ));
    setPhotoAssets((previous) => [...previous, ...assets]);
    updateDesign({ elements: [...design.elements, ...layers] });
    setSelectedLayerId(layers[0]?.id ?? null);
    const skipped = files.length - selectedFiles.length;
    setStatus(`${layers.length} photo${layers.length === 1 ? "" : "s"} added to the media library and card.${skipped ? ` ${skipped} file${skipped === 1 ? "" : "s"} skipped (type, size or six-photo limit).` : ""}`);
    event.target.value = "";
  }

  function replacePhotoAsset(assetId: string, file: File | undefined) {
    if (!file) return;
    if (!PHOTO_TYPES.has(file.type) || file.size > MAX_PHOTO_BYTES) {
      setStatus("Replacement must be a PNG, JPG, WebP or AVIF image under 8 MB.");
      return;
    }
    const content = URL.createObjectURL(file);
    objectUrls.current.add(content);
    const label = file.name.slice(0, 40) || "Photo";
    setPhotoAssets((assets) => assets.map((asset) =>
      asset.id === assetId ? { ...asset, content, label, size: file.size } : asset,
    ));
    updateDesign({
      elements: design.elements.map((layer) =>
        layer.kind === "photo" && layer.assetId === assetId
          ? { ...layer, content, label }
          : layer,
      ),
    });
    setStatus("Photo replaced locally; its frame and placement were preserved.");
  }

  function removePhotoAsset(assetId: string) {
    const asset = photoAssets.find((item) => item.id === assetId);
    if (!asset) return;
    const removedLayerIds = design.elements
      .filter((layer) => layer.kind === "photo" && layer.assetId === assetId)
      .map((layer) => layer.id);
    setPhotoAssets((assets) => assets.filter((item) => item.id !== assetId));
    updateDesign({
      elements: design.elements.filter((layer) => layer.kind !== "photo" || layer.assetId !== assetId),
    });
    if (selectedLayerId && removedLayerIds.includes(selectedLayerId)) setSelectedLayerId(null);
    setStatus(`${asset.label} removed from the media library and card.`);
  }

  function addPhotoToCanvas(asset: PhotoAsset, position?: PhotoPlacement) {
    const photoCount = design.elements.filter((layer) => layer.kind === "photo").length;
    if (photoCount >= 12) {
      setStatus("The canvas supports up to 12 photo layers.");
      return;
    }
    const baseZ = Math.max(0, ...design.elements.map((layer) => layer.z));
    const layer = createPhotoLayer(
      asset,
      baseZ + 1,
      position ?? { x: 38 + (photoCount % 3) * 12, y: 45 + (photoCount % 2) * 12 },
    );
    updateDesign({ elements: [...design.elements, layer] });
    setSelectedLayerId(layer.id);
    setStatus(`${asset.label} added to the card.`);
  }

  function arrangePhotos(layout = photoLayout) {
    setPhotoLayout(layout);
    if (layout === "free") {
      setStatus("Free placement selected. Drag each photo wherever you like.");
      return;
    }
    const photos = design.elements.filter((layer) => layer.kind === "photo");
    if (!photos.length) {
      setStatus("Upload a photo before choosing a composition.");
      return;
    }
    const positions = photoLayoutPositions(layout, selectedTemplate.composition);
    const nextElements = design.elements.map((layer) => {
      if (layer.kind !== "photo") return layer;
      const index = photos.findIndex((photo) => photo.id === layer.id);
      const position = positions[index % Math.max(1, positions.length)];
      if (!position) return layer;
      return {
        ...layer,
        ...position,
        rotation: position.rotation ?? 0,
      };
    });
    updateDesign({ elements: nextElements });
    setStatus(`${PHOTO_LAYOUTS.find((item) => item.id === layout)?.label ?? "Photo"} applied. Drag and edit every photo freely.`);
  }

  function addBackgroundPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!PHOTO_TYPES.has(file.type) || file.size > MAX_PHOTO_BYTES) {
      setStatus("Background must be a PNG, JPG, WebP or AVIF image under 8 MB.");
      event.target.value = "";
      return;
    }
    const content = URL.createObjectURL(file);
    objectUrls.current.add(content);
    setBackgroundPhotoUrl(content);
    updateDesign({ backgroundMode: "template" });
    setStatus("Local background image applied; it will not be added to public links.");
    event.target.value = "";
  }

  function patchLayer(id: string, patch: Partial<StickerLayer>) {
    updateDesign({
      elements: design.elements.map((layer) =>
        layer.id === id ? { ...layer, ...patch } : layer,
      ),
    });
  }

  function removeLayer(id: string) {
    updateDesign({ elements: design.elements.filter((layer) => layer.id !== id) });
    setSelectedLayerId(null);
  }

  function duplicateLayer(layer: StickerLayer) {
    const duplicate = { ...layer, id: crypto.randomUUID(), x: clamp(layer.x + 5, 3, 97), y: clamp(layer.y + 5, 3, 97), z: Math.max(0, ...design.elements.map((item) => item.z)) + 1 };
    updateDesign({ elements: [...design.elements, duplicate] });
    setSelectedLayerId(duplicate.id);
  }

  function moveLayerInStack(layer: StickerLayer, direction: -1 | 1) {
    const sorted = [...design.elements].sort((a, b) => a.z - b.z);
    const index = sorted.findIndex((item) => item.id === layer.id);
    const other = sorted[index + direction];
    if (!other) return;
    const elements = design.elements.map((item) => {
      if (item.id === layer.id) return { ...item, z: other.z };
      if (item.id === other.id) return { ...item, z: layer.z };
      return item;
    });
    updateDesign({ elements });
  }

  function handleLayerPointerDown(event: PointerEvent<HTMLElement>, id: string) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    setSelectedLayerId(id);
    const layer = design.elements.find((item) => item.id === id);
    if (!layer || layer.locked) return;
    const existing = [...activePointers.current.entries()].find(([, pointer]) => pointer.id === id);
    activePointers.current.set(event.pointerId, { id, x: event.clientX, y: event.clientY });
    if (event.pointerType === "touch" && existing && layer.kind === "photo") {
      const startDistance = Math.hypot(event.clientX - existing[1].x, event.clientY - existing[1].y);
      pinchRef.current = {
        id,
        distance: Math.max(1, startDistance),
        size: layer.size,
        pointers: [existing[0], event.pointerId],
      };
    } else {
      rememberDesign();
      dragRef.current = id;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePhotoResizeStart(event: PointerEvent<HTMLButtonElement>, id: string, signX: number, signY: number) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const layer = design.elements.find((item) => item.id === id);
    if (!layer || layer.locked) return;
    rememberDesign();
    dragRef.current = id;
    resizeRef.current = { id, startX: event.clientX, startY: event.clientY, startSize: layer.size, signX, signY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleLayerPointerMove(event: PointerEvent<HTMLElement>, id: string) {
    if (dragRef.current !== id || !cardRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    const resize = resizeRef.current;
    if (resize?.id === id) {
      const bounds = cardRef.current.getBoundingClientRect();
      const distance = ((event.clientX - resize.startX) * resize.signX + (event.clientY - resize.startY) * resize.signY) / 2;
      const layer = design.elements.find((item) => item.id === id);
      const heightRatio = bounds.height / bounds.width / (layer?.frame === "polaroid" ? 1.25 : 1);
      const maxSize = Math.max(12, Math.min(60, (layer?.x ?? 50) * 2, (100 - (layer?.x ?? 50)) * 2, (layer?.y ?? 50) * heightRatio * 2, (100 - (layer?.y ?? 50)) * heightRatio * 2));
      const size = clamp(Math.round(resize.startSize + (distance / bounds.width) * 100), 12, maxSize);
      setDesign((previous) => ({
        ...previous,
        elements: previous.elements.map((layer) => layer.id === id ? { ...layer, size } : layer),
      }));
      return;
    }
    const pinch = pinchRef.current;
    const pointer = activePointers.current.get(event.pointerId);
    if (pinch?.id === id && pointer) {
      activePointers.current.set(event.pointerId, { ...pointer, x: event.clientX, y: event.clientY });
      const first = activePointers.current.get(pinch.pointers[0]);
      const second = activePointers.current.get(pinch.pointers[1]);
      if (first && second) {
        const distance = Math.hypot(second.x - first.x, second.y - first.y);
        const size = clamp(Math.round(pinch.size * distance / pinch.distance), 12, 60);
        setDesign((previous) => ({
          ...previous,
          elements: previous.elements.map((layer) => layer.id === id ? { ...layer, size } : layer),
        }));
      }
      return;
    }
    const bounds = cardRef.current.getBoundingClientRect();
    const layerBounds = event.currentTarget.getBoundingClientRect();
    const minX = Math.min(48, (layerBounds.width / 2 / bounds.width) * 100);
    const minY = Math.min(48, (layerBounds.height / 2 / bounds.height) * 100);
    const rawX = ((event.clientX - bounds.left) / bounds.width) * 100;
    const rawY = ((event.clientY - bounds.top) / bounds.height) * 100;
    const xSnap = [25, 50, 75].find((point) => Math.abs(rawX - point) < 1.8 && point >= minX && point <= 100 - minX);
    const ySnap = [25, 50, 75].find((point) => Math.abs(rawY - point) < 1.8 && point >= minY && point <= 100 - minY);
    const x = clamp(xSnap ?? rawX, minX, 100 - minX);
    const y = clamp(ySnap ?? rawY, minY, 100 - minY);
    setAlignmentGuides({ x: xSnap ?? null, y: ySnap ?? null });
    setDesign((previous) => ({
      ...previous,
      elements: previous.elements.map((layer) => layer.id === id ? { ...layer, x, y } : layer),
    }));
  }

  function handleLayerPointerUp(event: PointerEvent<HTMLElement>) {
    event.stopPropagation();
    activePointers.current.delete(event.pointerId);
    pinchRef.current = null;
    resizeRef.current = null;
    dragRef.current = null;
    setAlignmentGuides({ x: null, y: null });
  }

  function handleTilt(event: PointerEvent<HTMLDivElement>) {
    if (!tiltEnabled || !canAnimate || event.pointerType !== "mouse" || dragRef.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientY - bounds.top) / bounds.height - 0.5;
    const y = (event.clientX - bounds.left) / bounds.width - 0.5;
    setTilt({ x: -x * 4, y: y * 5 });
  }

  function autoArrange() {
    const stickers = design.elements.filter((layer) => layer.kind === "sticker");
    const arranged = design.elements.map((layer, index) => {
      if (layer.kind === "photo") return layer;
      const point = [
        { x: 14, y: 20 },
        { x: 86, y: 22 },
        { x: 14, y: 78 },
        { x: 86, y: 78 },
        { x: 50, y: 12 },
      ][index % 5];
      return { ...layer, ...point };
    });
    updateDesign({ elements: arranged });
    setStatus(stickers.length ? "Decorations arranged around the safe margins." : "Add a decoration first to arrange it.");
  }

  function polishMessage() {
    const trimmed = design.message.trim().replace(/\s+/g, " ");
    const polished = trimmed
      ? `${trimmed.replace(/[.!?]*$/, "")}. May every day of 2027 bring you a new reason to smile.`
      : "May 2027 bring you joy, courage, and beautiful new beginnings.";
    updateDesign({ message: polished.slice(0, 280) });
    setStatus("Added a warm local wish suggestion. This is not AI-generated.");
  }

  function saveDraftNow() {
    try {
      localStorage.setItem(STORAGE_DRAFT, JSON.stringify({
        ...design,
        elements: design.elements.filter((layer) => layer.kind !== "photo"),
      }));
      setSaveMessage("Draft saved on this device.");
      setStatus("Draft saved.");
    } catch {
      setSaveMessage("Could not save; browser storage may be full.");
      setStatus("Could not save this draft.");
    }
  }

  async function download(format: "png" | "jpg") {
    if (!cardRef.current || exporting) return;
    setExporting(true);
    setStatus("Preparing your high-resolution card…");
    try {
      await document.fonts.ready;
      await Promise.all(
        Array.from(cardRef.current.querySelectorAll<HTMLImageElement>("[data-photo-frame] img")).map(async (image) => {
          if (!image.complete || image.naturalWidth < 1) await image.decode();
        }),
      );
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const canvas = await html2canvas(cardRef.current, {
        scale: resolutionScale,
        useCORS: true,
        backgroundColor: null,
        logging: false,
        onclone: (clonedDocument) => {
          const card = clonedDocument.getElementById("greeting-card");
          if (!card) return;
          card.style.setProperty("transform", "none", "important");
          card.style.setProperty("transition", "none", "important");
          card.querySelectorAll<HTMLElement>("[data-editor-ui]").forEach((element) => element.remove());
          card.querySelectorAll<HTMLElement>("[data-photo-frame]").forEach((layer) => {
            const image = layer.querySelector("img");
            if (!image) throw new Error("A photo layer is missing its image during export.");
            renderPhotoForExport(layer, image, resolutionScale);
          });
          card.querySelectorAll<HTMLElement>("*").forEach((element) => {
            element.style.setProperty("animation", "none", "important");
            element.style.setProperty("transition", "none", "important");
          });
        },
      });
      const type = format === "jpg" ? "image/jpeg" : "image/png";
      const link = document.createElement("a");
      link.download = `hello-2027-${selectedTemplate.id}.${format}`;
      link.href = canvas.toDataURL(type, format === "jpg" ? 0.94 : undefined);
      link.click();
      setStatus(`${format.toUpperCase()} card downloaded.`);
    } catch (error) {
      console.error("Greeting card export failed", error);
      setStatus("Export failed. Try a lower resolution or remove a large photo.");
    } finally {
      setExporting(false);
    }
  }

  function shareUrl() {
    const url = new URL("/wish-studio", window.location.origin);
    url.searchParams.set("card", encodeShareDesign(design));
    return url.toString();
  }

  function greetingText() {
    const greeting = design.recipient.trim()
      ? `Happy New Year 2027, ${design.recipient.trim()}!`
      : "Happy New Year 2027!";
    return `${greeting}\n\n${design.message.trim()}${design.sender.trim() ? `\n\nWith love, ${design.sender.trim()}` : ""}`;
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(greetingText());
      setStatus("Greeting message copied.");
    } catch {
      setStatus("Clipboard access is unavailable in this browser.");
    }
  }

  async function shareCard() {
    const url = shareUrl();
    try {
      if (navigator.share) {
        await navigator.share({ title: "HELLO 2027 Greeting", text: greetingText(), url });
        setStatus("Greeting shared.");
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatus("Personalized design link copied. Photos stay private on this device.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("Could not share the card. Try copying its message instead.");
    }
  }

  function shareWhatsApp() {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${greetingText()}\n\n${shareUrl()}`)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  const background = design.backgroundMode === "solid"
    ? design.backgroundColor
    : design.backgroundMode === "midnight"
      ? "radial-gradient(ellipse at 50% 0%, #45336f, #100e24 58%, #07070d)"
      : design.backgroundMode === "sunset"
        ? "linear-gradient(145deg, #f8c575, #d86c69 48%, #542d67)"
        : selectedTemplate.background;
  const selectedFont = FONT_MAP.get(design.font) ?? FONT_MAP.get("serif")!;
  const aspect = CARD_ASPECTS.find((item) => item.id === design.aspect) ?? CARD_ASPECTS[0]!;
  const aspectStyle = aspect.ratio;
  const alignmentClass = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  }[design.alignment];
  const titleAlignment = selectedTemplate.composition === "asymmetric"
    ? "text-right"
    : selectedTemplate.composition === "split" || selectedTemplate.composition === "editorial" || selectedTemplate.composition === "side-rail"
      ? "text-left"
      : alignmentClass;
  const isLandscape = design.aspect === "landscape";
  const isSquare = design.aspect === "square";

  return (
    <section className="relative overflow-hidden py-10 sm:py-14">
      <div className="pointer-events-none absolute inset-0 starfield opacity-20" />
      <Container className="relative">
        <SectionHeading
          eyebrow="Wish Studio · Creative Workspace"
          title="Make a little magic for 2027"
          description="Choose a design, make it yours, and send a bright beginning to someone you love."
        />

        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
          <Button size="sm" variant="secondary" disabled={!undoStack.length} onClick={undo}>Undo</Button>
          <Button size="sm" variant="secondary" disabled={!redoStack.length} onClick={redo}>Redo</Button>
          <Button size="sm" variant="secondary" onClick={saveDraftNow}>Save draft</Button>
          <Button size="sm" variant="secondary" onClick={restoreDraft}>Restore draft</Button>
          <Button size="sm" variant="secondary" onClick={() => setShowEditor((visible) => !visible)}>{showEditor ? "Preview only" : "Back to editor"}</Button>
          <Button size="sm" variant="ghost" onClick={resetDesign}>Reset</Button>
          <span className="ml-auto text-[11px] text-white/40" aria-live="polite">{saveMessage}</span>
        </div>

        <div className={`grid items-start gap-5 ${showEditor ? "xl:grid-cols-[370px_minmax(0,1fr)]" : "grid-cols-1"}`}>
          {showEditor && (
            <aside className="glass h-fit rounded-3xl p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-gold">Design controls</p>
                  <p className="mt-1 text-sm text-white/50">Everything stays in this browser</p>
                </div>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/40">50 designs</span>
              </div>

              <details open className="group border-b border-white/10 pb-4">
                <summary className="cursor-pointer list-none py-2 text-sm font-semibold text-white/85">1. Your greeting <span className="float-right text-white/40 group-open:rotate-180">⌄</span></summary>
                <div className="grid gap-3 pt-2">
                  <label className="text-xs text-white/55">Recipient
                    <input value={design.recipient} onChange={(event) => updateDesign({ recipient: event.target.value })} maxLength={60} placeholder="Who is this for?" className="mt-1.5 h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white" />
                  </label>
                  <label className="text-xs text-white/55">Sender
                    <input value={design.sender} onChange={(event) => updateDesign({ sender: event.target.value })} maxLength={60} placeholder="With love, ..." className="mt-1.5 h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white" />
                  </label>
                  <label className="text-xs text-white/55">Message <span className="float-right">{design.message.length}/280</span>
                    <textarea value={design.message} onChange={(event) => updateDesign({ message: event.target.value })} maxLength={280} rows={4} placeholder="Write a wish from the heart..." className="mt-1.5 min-h-24 w-full resize-y rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm leading-6 text-white" />
                  </label>
                  <Button size="sm" variant="secondary" onClick={polishMessage}>Polish with a classic wish</Button>
                </div>
              </details>

              <details open className="group border-b border-white/10 py-3">
                <summary className="cursor-pointer list-none py-1 text-sm font-semibold text-white/85">2. Template library <span className="float-right text-white/40 group-open:rotate-180">⌄</span></summary>
                <div className="pt-3">
                  <div className="flex gap-2">
                    <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search designs..." aria-label="Search templates" className="h-10 min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-3 text-xs text-white" />
                    <Button size="sm" variant="gold" onClick={surpriseMe}>Surprise me</Button>
                  </div>
                  <div className="mt-2 flex gap-2">
                    <select value={category} onChange={(event) => setCategory(event.target.value as TemplateCategory | "Favorites")} aria-label="Template category" className="h-9 min-w-0 flex-1 rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white">
                      {TEMPLATE_CATEGORIES.map((item) => <option key={item} value={item}>{item === "All" ? "All collections" : item}</option>)}
                      <option value="Favorites">My favorites ({favorites.length})</option>
                    </select>
                    <select value={sortMode} onChange={(event) => setSortMode(event.target.value as typeof sortMode)} aria-label="Sort templates" className="h-9 rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white">
                      <option value="featured">Featured</option>
                      <option value="name">A–Z</option>
                      <option value="recent">Recently used</option>
                    </select>
                  </div>
                  <div className="mt-3 grid max-h-64 grid-cols-3 gap-2 overflow-y-auto pr-1">
                    {filteredTemplates.map((template, index) => (
                      <div key={template.id} className="relative">
                        <button
                          type="button"
                          aria-pressed={design.templateId === template.id}
                          aria-label={`Use ${template.name} template`}
                          title={`${template.name} · ${template.descriptor}`}
                          onClick={() => selectTemplate(template)}
                          className={`relative h-[70px] w-full overflow-hidden rounded-lg border p-1 text-left transition hover:-translate-y-0.5 ${design.templateId === template.id ? "border-gold ring-2 ring-gold/40" : "border-white/10 hover:border-white/35"}`}
                          style={{ background: template.background }}
                        >
                          <span className="absolute inset-x-1 bottom-1 truncate rounded bg-black/45 px-1 py-1 text-[9px] font-medium text-white">{template.name}</span>
                          {index < 5 && sortMode === "featured" && <span className="absolute left-1 top-1 rounded bg-gold/90 px-1 text-[8px] font-bold text-black">FEATURED</span>}
                        </button>
                        <button type="button" aria-label={`${favorites.includes(template.id) ? "Remove from" : "Add to"} favorites: ${template.name}`} onClick={() => toggleFavorite(template.id)} className="absolute right-1 top-1 rounded-full bg-black/50 px-1.5 py-0.5 text-xs text-gold">{favorites.includes(template.id) ? "★" : "☆"}</button>
                      </div>
                    ))}
                    {!filteredTemplates.length && <p className="col-span-3 py-5 text-center text-xs text-white/40">No templates match your search.</p>}
                  </div>
                  <p className="mt-2 text-[10px] text-white/35">{filteredTemplates.length} designs · {selectedTemplate.category} collection</p>
                </div>
              </details>

              <details open className="group border-b border-white/10 py-3">
                <summary className="cursor-pointer list-none py-1 text-sm font-semibold text-white/85">3. Type & effects <span className="float-right text-white/40 group-open:rotate-180">⌄</span></summary>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <label className="text-[11px] text-white/50">Font family
                    <select value={design.font} onChange={(event) => updateDesign({ font: event.target.value })} className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white">{FONTS.map((font) => <option key={font.value} value={font.value}>{font.label}</option>)}</select>
                  </label>
                  <label className="text-[11px] text-white/50">Alignment
                    <select value={design.alignment} onChange={(event) => updateDesign({ alignment: event.target.value as DesignState["alignment"] })} className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select>
                  </label>
                  <label className="col-span-2 text-[11px] text-white/50">Message size · {design.fontSize}px
                    <input type="range" min="12" max="38" value={design.fontSize} onChange={(event) => updateDesign({ fontSize: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                  </label>
                  <label className="text-[11px] text-white/50">Font weight
                    <select value={design.fontWeight} onChange={(event) => updateDesign({ fontWeight: Number(event.target.value) })} className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white"><option value="300">Light</option><option value="400">Regular</option><option value="600">Semibold</option><option value="700">Bold</option><option value="800">Extra bold</option></select>
                  </label>
                  <label className="text-[11px] text-white/50">Text effect
                    <select value={design.textEffect} onChange={(event) => updateDesign({ textEffect: event.target.value as DesignState["textEffect"] })} className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white"><option value="none">None</option><option value="shadow">Soft shadow</option><option value="glow">Glow</option><option value="outline">Outline</option><option value="gradient">Gradient</option></select>
                  </label>
                  <label className="text-[11px] text-white/50">Letter spacing · {design.letterSpacing}px
                    <input type="range" min="-1" max="8" value={design.letterSpacing} onChange={(event) => updateDesign({ letterSpacing: Number(event.target.value) })} className="mt-2 block w-full accent-[#ffd166]" />
                  </label>
                  <label className="text-[11px] text-white/50">Line height · {design.lineHeight.toFixed(2)}
                    <input type="range" min="1.1" max="2" step="0.05" value={design.lineHeight} onChange={(event) => updateDesign({ lineHeight: Number(event.target.value) })} className="mt-2 block w-full accent-[#ffd166]" />
                  </label>
                  <label className="text-[11px] text-white/50">Text opacity · {design.textOpacity}%
                    <input type="range" min="25" max="100" value={design.textOpacity} onChange={(event) => updateDesign({ textOpacity: Number(event.target.value) })} className="mt-2 block w-full accent-[#ffd166]" />
                  </label>
                  <label className="flex items-center gap-2 text-[11px] text-white/50">Text color
                    <input type="color" value={design.textColor} onChange={(event) => updateDesign({ textColor: event.target.value })} aria-label="Message text color" className="h-8 w-10 cursor-pointer rounded bg-transparent" />
                  </label>
                </div>
              </details>

              <details open className="group border-b border-white/10 py-3">
                <summary className="cursor-pointer list-none py-1 text-sm font-semibold text-white/85">4. Canvas & background <span className="float-right text-white/40 group-open:rotate-180">⌄</span></summary>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <label className="text-[11px] text-white/50">Card format
                    <select value={design.aspect} onChange={(event) => updateDesign({ aspect: event.target.value as CardAspect })} className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white">{CARD_ASPECTS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
                  </label>
                  <label className="text-[11px] text-white/50">Background
                    <select value={design.backgroundMode} onChange={(event) => updateDesign({ backgroundMode: event.target.value as DesignState["backgroundMode"] })} className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white"><option value="template">Template artwork</option><option value="solid">Solid color</option><option value="midnight">Midnight gradient</option><option value="sunset">Sunset gradient</option></select>
                  </label>
                  {design.backgroundMode === "solid" && <label className="col-span-2 flex items-center gap-2 text-[11px] text-white/50">Background color <input type="color" value={design.backgroundColor} onChange={(event) => updateDesign({ backgroundColor: event.target.value })} className="h-8 w-10 rounded bg-transparent" /></label>}
                  <label className="col-span-2 text-[11px] text-white/50">Artwork opacity · {design.backgroundOpacity}%
                    <input type="range" min="20" max="100" value={design.backgroundOpacity} onChange={(event) => updateDesign({ backgroundOpacity: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                  </label>
                  <label className="col-span-2 text-[11px] text-white/50">Use a private photo as background
                    <input type="file" accept="image/*" onChange={addBackgroundPhoto} className="mt-1.5 block w-full text-xs text-white/50 file:mr-2 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white" />
                  </label>
                  {backgroundPhotoUrl && <Button size="sm" variant="ghost" onClick={() => setBackgroundPhotoUrl(null)}>Remove background photo</Button>}
                </div>
              </details>

              <details open className="group border-b border-white/10 py-3">
                <summary className="cursor-pointer list-none py-1 text-sm font-semibold text-white/85">5. Photo studio <span className="float-right text-white/40 group-open:rotate-180">⌄</span></summary>
                <div className="pt-3">
                  <label className="block text-[11px] text-white/50">Photo role
                    <select value={photoRole} onChange={(event) => setPhotoRole(event.target.value as PhotoRole)} className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white">
                      {PHOTO_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
                    </select>
                  </label>
                  <label className="mt-3 block text-[11px] text-white/50">Upload up to six private photos at once
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/avif" multiple onChange={addPhotos} className="mt-1.5 block w-full text-xs text-white/50 file:mr-2 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white" />
                  </label>
                  <p className="mt-1 text-[10px] text-white/35">PNG, JPG, WebP or AVIF · 8 MB max each · stored locally only</p>
                  <div className="mt-3 rounded-xl border border-white/10 bg-black/10 p-2.5">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-white/55">Media library · {photoAssets.length}/{MAX_PHOTOS}</p>
                      {photoAssets.length > 0 && <Button size="sm" variant="ghost" onClick={() => setShowPhotoPlaceholders((show) => !show)}>{showPhotoPlaceholders ? "Hide guides" : "Photo guides"}</Button>}
                    </div>
                    {photoAssets.length ? (
                      <div className="space-y-2">
                        {photoAssets.map((asset) => (
                          <div key={asset.id} className="flex items-center gap-2 rounded-lg border border-white/10 p-2">
                            <img src={asset.content} alt="" className="h-12 w-12 shrink-0 rounded-md object-cover" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[11px] text-white/80">{asset.label}</p>
                              <p className="text-[10px] text-white/40">{asset.role} · {(asset.size / 1024).toFixed(0)} KB</p>
                              <button type="button" onClick={() => addPhotoToCanvas(asset)} className="mt-1 text-[10px] text-neon">Add another copy to card</button>
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="cursor-pointer rounded border border-white/10 px-2 py-1 text-[10px] text-white/60">Replace
                                <input type="file" accept="image/png,image/jpeg,image/webp,image/avif" aria-label={`Replace ${asset.label}`} className="sr-only" onChange={(event) => { replacePhotoAsset(asset.id, event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
                              </label>
                              <button type="button" onClick={() => removePhotoAsset(asset.id)} className="rounded border border-white/10 px-2 py-1 text-[10px] text-rose-200">Remove</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : <p className="text-[10px] text-white/35">Uploaded images appear here and on the canvas. Removing a canvas layer keeps its media available.</p>}
                  </div>
                  <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                    <label className="text-[10px] text-white/50">Photo layout
                      <select value={photoLayout} onChange={(event) => setPhotoLayout(event.target.value as PhotoLayout)} aria-label="Photo layout" className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white">
                        {PHOTO_LAYOUTS.map((layout) => <option key={layout.id} value={layout.id}>{layout.label}</option>)}
                      </select>
                    </label>
                    <Button size="sm" variant="secondary" className="self-end" onClick={() => arrangePhotos()}>Arrange</Button>
                  </div>
                  <p className="mt-2 text-[10px] text-white/35">Arrangements are starting points; drag, resize and restyle each photo freely.</p>
                </div>
              </details>

              <details open className="group border-b border-white/10 py-3">
                <summary className="cursor-pointer list-none py-1 text-sm font-semibold text-white/85">6. Decorations <span className="float-right text-white/40 group-open:rotate-180">⌄</span></summary>
                <div className="pt-3">
                  {STICKER_GROUPS.map((group) => (
                    <div key={group.name} className="mb-3">
                      <p className="mb-1.5 text-[10px] uppercase tracking-wider text-white/35">{group.name}</p>
                      <div className="grid grid-cols-6 gap-1.5">
                        {group.items.map((item) => <button key={item.label} type="button" title={`Add ${item.label}`} aria-label={`Add ${item.label}`} onClick={() => addSticker(item.icon, item.label)} className="rounded-lg border border-white/10 bg-white/5 py-2 text-lg transition hover:border-gold/50 hover:bg-white/10">{item.icon}</button>)}
                      </div>
                    </div>
                  ))}
                  <Button size="sm" variant="secondary" onClick={autoArrange}>Auto arrange</Button>
                </div>
              </details>

              <details open className="group border-b border-white/10 py-3">
                <summary className="cursor-pointer list-none py-1 text-sm font-semibold text-white/85">7. Layers & properties <span className="float-right text-white/40 group-open:rotate-180">⌄</span></summary>
                <div className="mt-3 space-y-2">
                  {[...design.elements].sort((a, b) => b.z - a.z).map((layer) => (
                    <div key={layer.id} className={`rounded-lg border p-2 ${selectedLayerId === layer.id ? "border-gold/50 bg-gold/5" : "border-white/10"}`}>
                      <div className="flex items-center gap-1">
                        <button type="button" aria-pressed={selectedLayerId === layer.id} onClick={() => setSelectedLayerId(layer.id)} className="min-w-0 flex-1 truncate text-left text-xs text-white/75">{layer.kind === "photo" ? "▧" : layer.content} {layer.label}{layer.hidden ? " · hidden" : ""}{layer.locked ? " · locked" : ""}</button>
                        <button type="button" aria-label={`Move ${layer.label} forward`} onClick={() => moveLayerInStack(layer, 1)} className="px-1 text-xs text-white/45">↑</button>
                        <button type="button" aria-label={`Move ${layer.label} backward`} onClick={() => moveLayerInStack(layer, -1)} className="px-1 text-xs text-white/45">↓</button>
                        <button type="button" aria-label={`Duplicate ${layer.label}`} onClick={() => duplicateLayer(layer)} className="px-1 text-xs text-white/45">⧉</button>
                        <button type="button" aria-label={`${layer.hidden ? "Show" : "Hide"} ${layer.label}`} onClick={() => patchLayer(layer.id, { hidden: !layer.hidden })} className="px-1 text-xs text-white/45">{layer.hidden ? "◉" : "◌"}</button>
                        <button type="button" aria-label={`${layer.locked ? "Unlock" : "Lock"} ${layer.label}`} onClick={() => patchLayer(layer.id, { locked: !layer.locked })} className="px-1 text-xs text-white/45">{layer.locked ? "🔒" : "⌑"}</button>
                        <button type="button" aria-label={`Delete ${layer.label}`} onClick={() => removeLayer(layer.id)} className="px-1 text-xs text-rose-300">×</button>
                      </div>
                      <label className="mt-2 block text-[9px] text-white/40">Rename layer
                        <input value={layer.label} maxLength={40} onChange={(event) => patchLayer(layer.id, { label: event.target.value })} aria-label={`Rename ${layer.label}`} className="mt-1 h-8 w-full rounded border border-white/10 bg-white/5 px-2 text-[10px] text-white/75" />
                      </label>
                    </div>
                  ))}
                  {!selectedLayer && <p className="text-[11px] text-white/40">Select a photo or decoration to adjust it.</p>}
                  {selectedLayer && (
                    <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-black/10 p-3">
                      <label className="text-[10px] text-white/50">Size · {selectedLayer.size}
                        <input type="range" min={selectedLayer.kind === "photo" ? 12 : 20} max={selectedLayer.kind === "photo" ? 60 : 84} value={selectedLayer.size} onChange={(event) => patchLayer(selectedLayer.id, { size: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                      </label>
                      <label className="text-[10px] text-white/50">Rotate · {selectedLayer.rotation}°
                        <input type="range" min="-180" max="180" value={selectedLayer.rotation} onChange={(event) => patchLayer(selectedLayer.id, { rotation: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                      </label>
                      {selectedLayer.kind === "photo" && <>
                        <label className="text-[10px] text-white/50">Crop zoom · {selectedLayer.zoom.toFixed(1)}×
                          <input type="range" min="1" max="2.5" step="0.1" value={selectedLayer.zoom} onChange={(event) => patchLayer(selectedLayer.id, { zoom: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                        </label>
                        <label className="text-[10px] text-white/50">Frame style
                          <select value={selectedLayer.frame} onChange={(event) => patchLayer(selectedLayer.id, { frame: event.target.value as PhotoFrame })} className="mt-1 h-8 w-full rounded-lg border border-white/10 bg-[#11101d] px-2 text-[10px] text-white">
                            <option value="circle">Circular</option><option value="oval">Oval</option><option value="square">Square</option><option value="rounded">Rounded rectangle</option><option value="heart">Heart</option><option value="polaroid">Polaroid</option><option value="diamond">Diamond</option><option value="hexagon">Hexagon</option><option value="luxury">Luxury gold</option><option value="floral">Floral</option><option value="vintage">Vintage</option><option value="custom">Custom border</option>
                          </select>
                        </label>
                        <label className="text-[10px] text-white/50">Crop left/right
                          <input type="range" min="0" max="100" value={selectedLayer.cropX} onChange={(event) => patchLayer(selectedLayer.id, { cropX: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                        </label>
                        <label className="text-[10px] text-white/50">Crop up/down
                          <input type="range" min="0" max="100" value={selectedLayer.cropY} onChange={(event) => patchLayer(selectedLayer.id, { cropY: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                        </label>
                        <label className="text-[10px] text-white/50">Brightness · {selectedLayer.brightness}%
                          <input type="range" min="50" max="150" value={selectedLayer.brightness} onChange={(event) => patchLayer(selectedLayer.id, { brightness: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                        </label>
                        <label className="text-[10px] text-white/50">Contrast · {selectedLayer.contrast}%
                          <input type="range" min="50" max="150" value={selectedLayer.contrast} onChange={(event) => patchLayer(selectedLayer.id, { contrast: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                        </label>
                        <label className="text-[10px] text-white/50">Saturation · {selectedLayer.saturation}%
                          <input type="range" min="0" max="200" value={selectedLayer.saturation} onChange={(event) => patchLayer(selectedLayer.id, { saturation: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                        </label>
                        <label className="text-[10px] text-white/50">Blur · {selectedLayer.blur}px
                          <input type="range" min="0" max="8" value={selectedLayer.blur} onChange={(event) => patchLayer(selectedLayer.id, { blur: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                        </label>
                        <label className="text-[10px] text-white/50">Opacity · {selectedLayer.opacity}%
                          <input type="range" min="10" max="100" value={selectedLayer.opacity} onChange={(event) => patchLayer(selectedLayer.id, { opacity: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                        </label>
                        <label className="text-[10px] text-white/50">Border width · {selectedLayer.borderWidth}px
                          <input type="range" min="0" max="12" value={selectedLayer.borderWidth} onChange={(event) => patchLayer(selectedLayer.id, { borderWidth: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                        </label>
                        <label className="text-[10px] text-white/50">Corner radius · {selectedLayer.cornerRadius}px
                          <input type="range" min="0" max="50" value={selectedLayer.cornerRadius} onChange={(event) => patchLayer(selectedLayer.id, { cornerRadius: Number(event.target.value) })} className="mt-1 block w-full accent-[#ffd166]" />
                        </label>
                        <label className="flex items-center gap-2 text-[10px] text-white/55">Border color
                          <input type="color" value={selectedLayer.borderColor} onChange={(event) => patchLayer(selectedLayer.id, { borderColor: event.target.value })} aria-label="Photo border color" className="h-7 w-9 rounded bg-transparent" />
                        </label>
                        <label className="flex items-center gap-2 text-[10px] text-white/55"><input type="checkbox" checked={selectedLayer.grayscale} onChange={(event) => patchLayer(selectedLayer.id, { grayscale: event.target.checked, sepia: false })} className="accent-[#ffd166]" /> Grayscale</label>
                        <label className="flex items-center gap-2 text-[10px] text-white/55"><input type="checkbox" checked={selectedLayer.sepia} onChange={(event) => patchLayer(selectedLayer.id, { sepia: event.target.checked, grayscale: false })} className="accent-[#ffd166]" /> Sepia</label>
                        <label className="flex items-center gap-2 text-[10px] text-white/55"><input type="checkbox" checked={selectedLayer.shadow} onChange={(event) => patchLayer(selectedLayer.id, { shadow: event.target.checked })} className="accent-[#ffd166]" /> Shadow</label>
                        <label className="flex items-center gap-2 text-[10px] text-white/55"><input type="checkbox" checked={selectedLayer.glow} onChange={(event) => patchLayer(selectedLayer.id, { glow: event.target.checked })} className="accent-[#ffd166]" /> Glow</label>
                      </>}
                      <p className="col-span-2 text-[10px] text-white/35">Drag on the card to position. Keyboard: focus the selected layer and use arrow keys.</p>
                    </div>
                  )}
                </div>
              </details>

              <details className="group border-b border-white/10 py-3">
                <summary className="cursor-pointer list-none py-1 text-sm font-semibold text-white/85">8. My saved designs <span className="float-right text-white/40 group-open:rotate-180">⌄</span></summary>
                <div className="mt-3 grid gap-2">
                  <input value={designName} onChange={(event) => setDesignName(event.target.value)} maxLength={50} aria-label="Saved design name" className="h-9 rounded-lg border border-white/10 bg-white/5 px-3 text-xs text-white" />
                  <Button size="sm" variant="secondary" onClick={saveNamedDesign}>Save named design</Button>
                  {savedDesigns.map((item) => (
                    <div key={item.id} className="flex items-center gap-2 rounded-lg border border-white/10 p-2">
                      <span className="min-w-0 flex-1 truncate text-xs text-white/65">{item.name}</span>
                      <button type="button" onClick={() => loadSavedDesign(item)} className="text-[10px] text-neon">Load</button>
                      <button type="button" onClick={() => duplicateSavedDesign(item)} className="text-[10px] text-gold">Duplicate</button>
                      <button type="button" onClick={() => setSavedDesigns((items) => items.filter((saved) => saved.id !== item.id))} className="text-[10px] text-rose-300">Delete</button>
                    </div>
                  ))}
                  {savedDesigns.length > 0 && <Button size="sm" variant="ghost" onClick={() => { setSavedDesigns([]); setRecentTemplates([]); setStatus("Saved designs and recent templates cleared."); }}>Clear design history</Button>}
                  {!savedDesigns.length && <p className="text-[10px] text-white/35">Saved designs are private to this browser. Photo uploads are excluded.</p>}
                </div>
              </details>
            </aside>
          )}

          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-neon">Canvas · {selectedTemplate.name}</p>
                <p className="mt-1 text-xs text-white/40">{aspect.label} · drag photos and decorations to position them</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-[10px] text-white/45">Resolution
                  <select value={resolutionScale} onChange={(event) => setResolutionScale(Number(event.target.value))} className="ml-1 h-8 rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white">{RESOLUTIONS.map((item) => <option key={item.scale} value={item.scale}>{item.label}</option>)}</select>
                </label>
                <label className="text-[10px] text-white/45">Zoom
                  <select value={design.zoom} onChange={(event) => updateDesign({ zoom: Number(event.target.value) })} className="ml-1 h-8 rounded-lg border border-white/10 bg-[#11101d] px-2 text-xs text-white"><option value="80">80%</option><option value="100">Fit · 100%</option><option value="120">120%</option></select>
                </label>
                <Button size="sm" variant="gold" onClick={randomizeDesign}>Random premium design</Button>
              </div>
            </div>

            <div className="overflow-auto rounded-[28px] border border-white/10 bg-black/20 p-3 sm:p-6 lg:p-8">
              <div className="mx-auto w-full max-w-[620px]" style={{ transform: `scale(${design.zoom / 100})`, transformOrigin: "top center" }}>
                <div
                  id="greeting-card"
                  ref={cardRef}
                  onPointerMove={handleTilt}
                  onPointerLeave={() => setTilt({ x: 0, y: 0 })}
                  className={`relative isolate mx-auto w-full overflow-hidden rounded-[26px] border shadow-[0_30px_90px_rgba(0,0,0,.4)] sm:rounded-[32px] ${canAnimate ? "transition-transform duration-300 ease-out" : ""}`}
                  style={{
                    aspectRatio: aspectStyle,
                    background: design.backgroundColor,
                    borderColor: selectedTemplate.frame,
                    transform: tiltEnabled && canAnimate ? `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` : "none",
                  }}
                >
                  <div className="absolute inset-0 z-0" style={{
                    background: backgroundPhotoUrl ? `linear-gradient(0deg, rgba(5,5,12,.25), rgba(5,5,12,.25)), url("${backgroundPhotoUrl}") center / cover no-repeat` : background,
                    opacity: design.backgroundOpacity / 100,
                  }} />
                  <CardArtwork type={selectedTemplate.ornament} animated={canAnimate} composition={selectedTemplate.composition} />
                  <div className="pointer-events-none absolute inset-3 z-[2] rounded-[20px] border sm:inset-4 sm:rounded-[26px]" style={{ borderColor: selectedTemplate.frame }} />
                  <div className="pointer-events-none absolute inset-5 z-[2] rounded-[16px] border opacity-40 sm:inset-7 sm:rounded-[20px]" style={{ borderColor: selectedTemplate.accent }} />
                  {selectedTemplate.composition === "side-rail" && <div className="pointer-events-none absolute inset-y-[14%] left-[7%] z-[3] w-1 rounded-full" style={{ backgroundColor: selectedTemplate.accent }} />}
                  {selectedTemplate.composition === "ribbon" && <div className="pointer-events-none absolute left-0 right-0 top-[15%] z-[3] border-y py-2 text-center text-[10px] uppercase tracking-[.35em]" style={{ borderColor: selectedTemplate.frame, background: `${selectedTemplate.accent}22`, color: selectedTemplate.accent }}>A year of wonder</div>}
                  {selectedTemplate.composition === "seal" && <div className="pointer-events-none absolute right-[9%] top-[10%] z-[3] flex h-14 w-14 items-center justify-center rounded-full border text-xs font-bold tracking-widest" style={{ borderColor: selectedTemplate.accent, color: selectedTemplate.accent }}>2027</div>}
                  {selectedTemplate.composition === "stacked" && <div className="pointer-events-none absolute inset-[10%] z-[2] rounded-[24px] border border-dashed opacity-50" style={{ borderColor: selectedTemplate.accent }} />}
                  {canAnimate && (
                    <>
                      <span className="pointer-events-none absolute left-[18%] top-[25%] z-[4] h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_16px_5px_rgba(255,255,255,.45)] animate-pulse" />
                      <span className="pointer-events-none absolute right-[17%] top-[61%] z-[4] h-1 w-1 rounded-full animate-pulse" style={{ backgroundColor: selectedTemplate.accent, boxShadow: `0 0 14px 4px ${selectedTemplate.accent}`, animationDelay: "1s" }} />
                    </>
                  )}

                  <div className="pointer-events-none absolute inset-0 z-[5]">
                    {/* eslint-disable-next-line react-hooks/refs -- mapped pointer callbacks read refs only after user input */}
                    {design.elements.map((layer) => (
                      <div
                        key={layer.id}
                        data-studio-layer={layer.id}
                        data-photo-frame={layer.kind === "photo" ? layer.frame : undefined}
                        data-photo-label={layer.kind === "photo" ? layer.label : undefined}
                        data-photo-border-color={layer.kind === "photo" ? layer.borderColor : undefined}
                        data-photo-border-width={layer.kind === "photo" ? layer.borderWidth : undefined}
                        data-photo-corner-radius={layer.kind === "photo" ? layer.cornerRadius : undefined}
                        data-photo-zoom={layer.kind === "photo" ? layer.zoom : undefined}
                        data-photo-crop-x={layer.kind === "photo" ? layer.cropX : undefined}
                        data-photo-crop-y={layer.kind === "photo" ? layer.cropY : undefined}
                        data-photo-brightness={layer.kind === "photo" ? layer.brightness : undefined}
                        data-photo-contrast={layer.kind === "photo" ? layer.contrast : undefined}
                        data-photo-saturation={layer.kind === "photo" ? layer.saturation : undefined}
                        data-photo-grayscale={layer.kind === "photo" ? layer.grayscale : undefined}
                        data-photo-sepia={layer.kind === "photo" ? layer.sepia : undefined}
                        data-photo-blur={layer.kind === "photo" ? layer.blur : undefined}
                        data-photo-shadow={layer.kind === "photo" ? layer.shadow : undefined}
                        data-photo-glow={layer.kind === "photo" ? layer.glow : undefined}
                        role="button"
                        tabIndex={0}
                        aria-label={`${layer.label} layer. Drag to move.`}
                        onPointerDown={(event) => handleLayerPointerDown(event, layer.id)}
                        onPointerMove={(event) => handleLayerPointerMove(event, layer.id)}
                        onPointerUp={handleLayerPointerUp}
                        onPointerCancel={handleLayerPointerUp}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") setSelectedLayerId(layer.id);
                          if (!layer.locked && event.key.startsWith("Arrow")) {
                            event.preventDefault();
                            const dx = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
                            const dy = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
                            patchLayer(layer.id, {
                              x: clamp(layer.x + dx, layer.kind === "photo" ? layer.size / 2 : 4, 100 - (layer.kind === "photo" ? layer.size / 2 : 4)),
                              y: clamp(layer.y + dy, layer.kind === "photo" ? layer.size / 2 : 4, 100 - (layer.kind === "photo" ? layer.size / 2 : 4)),
                            });
                          }
                        }}
                        onClick={(event) => { event.stopPropagation(); setSelectedLayerId(layer.id); }}
                        className={`pointer-events-auto absolute touch-none select-none ${layer.locked ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
                        style={{
                          left: `${layer.x}%`,
                          top: `${layer.y}%`,
                          zIndex: layer.z,
                          display: layer.hidden ? "none" : undefined,
                          width: layer.kind === "photo" ? `${layer.size}%` : undefined,
                          transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                          fontSize: `clamp(22px, ${layer.size / 4}vw, 82px)`,
                        }}
                      >
                        {layer.kind === "photo" ? (
                          <div
                            className={`relative ${layer.frame === "polaroid" ? "aspect-[4/5]" : "aspect-square"} ${layer.frame === "polaroid" ? "" : "overflow-hidden"}`}
                            style={{
                              width: "100%",
                              opacity: layer.opacity / 100,
                              ...photoFrameDecoration(layer),
                              ...photoFrameShape(layer.frame, layer.cornerRadius),
                            }}
                          >
                            <img
                              src={layer.content}
                              alt={layer.label}
                              onError={() => { setStatus(`Could not load ${layer.label}; it was removed from the preview.`); removeLayer(layer.id); }}
                              className={layer.frame === "polaroid" ? "absolute left-[4%] top-[4%] h-[72%] w-[92%] object-cover" : "h-full w-full object-cover"}
                              style={{
                                transform: `scale(${layer.zoom})`,
                                objectPosition: `${layer.cropX}% ${layer.cropY}%`,
                                ...photoFrameShape(layer.frame, layer.cornerRadius),
                                filter: `brightness(${layer.brightness}%) contrast(${layer.contrast}%) saturate(${layer.saturation}%)${layer.grayscale ? " grayscale(100%)" : ""}${layer.sepia ? " sepia(100%)" : ""}${layer.blur ? ` blur(${layer.blur}px)` : ""}`,
                              }}
                            />
                            {layer.frame === "polaroid" && <span className="absolute inset-x-1 bottom-[3%] truncate text-center font-serif text-[clamp(8px,1vw,13px)] text-[#332516]">{layer.label}</span>}
                            {layer.frame === "floral" && <span aria-hidden="true" className="pointer-events-none absolute left-1 top-0 text-[clamp(12px,2vw,24px)] drop-shadow">✿</span>}
                            {selectedLayerId === layer.id && !layer.locked && ([
                              { key: "top-left", left: "0%", top: "0%", transform: "translate(-40%,-40%)", sx: -1, sy: -1 },
                              { key: "top-right", left: "100%", top: "0%", transform: "translate(-60%,-40%)", sx: 1, sy: -1 },
                              { key: "bottom-left", left: "0%", top: "100%", transform: "translate(-40%,-60%)", sx: -1, sy: 1 },
                              { key: "bottom-right", left: "100%", top: "100%", transform: "translate(-60%,-60%)", sx: 1, sy: 1 },
                            ] as const).map((handle) => (
                              <button
                                key={handle.key}
                                type="button"
                                data-editor-ui="resize-handle"
                                aria-label={`Resize ${layer.label} from ${handle.key}`}
                                onPointerDown={(event) => handlePhotoResizeStart(event, layer.id, handle.sx, handle.sy)}
                                onPointerUp={handleLayerPointerUp}
                                onPointerCancel={handleLayerPointerUp}
                                className="pointer-events-auto absolute z-50 h-5 w-5 touch-none rounded-full border-2 border-white bg-[#e8c66a] shadow"
                                style={{ left: handle.left, top: handle.top, transform: handle.transform }}
                              />
                            ))}
                          </div>
                        ) : <span aria-hidden="true">{layer.content}</span>}
                        {selectedLayerId === layer.id && <span data-editor-ui="selection" className={`pointer-events-none absolute -inset-2 border-2 border-dashed border-yellow-200 ${layer.kind === "photo" && layer.frame === "circle" ? "rounded-full" : "rounded-xl"}`} />}
                      </div>
                    ))}
                  </div>
                  {showPhotoPlaceholders && photoAssets.length > 0 && templatePhotoPositions(selectedTemplate.composition).slice(0, Math.min(3, photoAssets.length)).map((position, index) => {
                    const asset = photoAssets[index];
                    if (!asset) return null;
                    return (
                      <button
                        key={`${asset.id}-guide-${index}`}
                        type="button"
                        data-editor-ui="photo-placeholder"
                        aria-label={`Add ${asset.role} photo ${asset.label} at suggested position`}
                        onClick={() => addPhotoToCanvas(asset, { ...position, size: 25 })}
                        className="pointer-events-auto absolute z-[8] flex aspect-square -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-dashed border-gold/80 bg-black/25 text-center text-[9px] text-white/85"
                        style={{ left: `${position.x}%`, top: `${position.y}%`, width: "25%" }}
                      >
                        + {asset.role}
                      </button>
                    );
                  })}
                  {alignmentGuides.x !== null && <span data-editor-ui="alignment-guide" className="pointer-events-none absolute inset-y-0 z-[9] border-l border-dashed border-cyan-200/80" style={{ left: `${alignmentGuides.x}%` }} />}
                  {alignmentGuides.y !== null && <span data-editor-ui="alignment-guide" className="pointer-events-none absolute inset-x-0 z-[9] border-t border-dashed border-cyan-200/80" style={{ top: `${alignmentGuides.y}%` }} />}

                  <div className={`pointer-events-none relative z-10 flex h-full flex-col px-[9%] ${isLandscape ? "px-[7%] py-[5%] text-left" : `${compositionClasses(selectedTemplate.composition)} ${titleAlignment}`}`}>
                    {isLandscape ? (
                      <div className="grid h-full w-full grid-cols-[0.82fr_1.18fr] items-center gap-[4%]">
                        <div className="min-w-0">
                          <div className="mb-1 flex items-center gap-1 text-[7px] uppercase tracking-[0.18em] opacity-80 sm:text-[9px]">
                            <span className="h-px w-3 shrink-0" style={{ backgroundColor: selectedTemplate.accent }} />
                            <span className="truncate">{selectedTemplate.category}</span>
                          </div>
                          <p className="text-[8px] font-medium uppercase tracking-[0.12em] opacity-90 sm:text-[10px]">Happy New Year</p>
                          <h2 className={`my-0.5 max-w-full break-words font-bold leading-[.98] tracking-[-.045em] drop-shadow-[0_5px_20px_rgba(0,0,0,.25)] ${canAnimate ? "animate-pulse" : ""}`} style={{ ...effectStyle(design.textEffect, selectedTemplate.accent), color: design.textEffect === "gradient" ? "transparent" : selectedTemplate.accent, fontSize: "clamp(38px, 10vw, 76px)", fontWeight: design.fontWeight, letterSpacing: `${design.letterSpacing - 0.04}em`, textShadow: design.textEffect === "none" ? `0 4px 30px ${selectedTemplate.accent}44` : effectStyle(design.textEffect, selectedTemplate.accent).textShadow }}>2027</h2>
                          <span className="text-[7px] uppercase tracking-[0.1em] opacity-75 sm:text-[9px]">A new year · a new beginning</span>
                        </div>
                        <div className={`min-w-0 ${alignmentClass}`}>
                          {design.recipient.trim() && <p className="mb-0 break-words text-[8px] tracking-wide opacity-85 sm:text-[10px]">For {design.recipient.trim()}</p>}
                          <p className="whitespace-pre-wrap break-words" style={{ ...effectStyle(design.textEffect, design.textColor), color: design.textEffect === "gradient" ? "transparent" : design.textColor, fontFamily: selectedFont, fontSize: "clamp(8px, 1.8vw, 12px)", fontWeight: design.fontWeight, letterSpacing: `${design.letterSpacing / 10}em`, lineHeight: Math.min(design.lineHeight, 1.1), opacity: design.textOpacity / 100 }}>
                            {design.message || "Your heartfelt message will appear here."}
                          </p>
                          <div className="mt-0 flex items-center gap-1">
                            <span className="text-[9px]" style={{ color: selectedTemplate.accent }}>✦</span>
                            <span className="h-px w-5 opacity-60" style={{ backgroundColor: selectedTemplate.accent }} />
                            <span className="text-[9px]" style={{ color: selectedTemplate.accent }}>✦</span>
                          </div>
                          {design.sender.trim() && <p className="mt-0 break-words text-[8px] tracking-wide opacity-85 sm:text-[10px]">With love, {design.sender.trim()}</p>}
                        </div>
                      </div>
                    ) : (
                      <>
                        {selectedTemplate.composition === "portrait" && !design.elements.some((layer) => layer.kind === "photo") && <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border text-xl" style={{ borderColor: selectedTemplate.accent, color: selectedTemplate.accent }}>✦</div>}
                        <div className={`flex items-center gap-3 text-[9px] uppercase tracking-[0.34em] opacity-80 sm:text-xs ${isSquare ? "mb-1" : "mb-3"} ${selectedTemplate.composition === "split" || selectedTemplate.composition === "editorial" || selectedTemplate.composition === "side-rail" ? "justify-start" : "justify-center"}`}>
                          <span className="h-px w-8" style={{ backgroundColor: selectedTemplate.accent }} />
                          <span>{selectedTemplate.category} collection</span>
                          <span className="h-px w-8" style={{ backgroundColor: selectedTemplate.accent }} />
                        </div>
                        {design.recipient.trim() && <p className={`max-w-full break-words text-sm tracking-wide opacity-85 sm:text-base ${isSquare ? "mb-1" : "mb-2"}`}>For {design.recipient.trim()}</p>}
                        <p className="text-[clamp(11px,2vw,16px)] font-medium uppercase tracking-[0.3em] opacity-90">Happy New Year</p>
                        <h2 className={`my-1 max-w-full break-words font-bold leading-[.98] tracking-[-.045em] drop-shadow-[0_5px_20px_rgba(0,0,0,.25)] ${canAnimate ? "animate-pulse" : ""}`} style={{ ...effectStyle(design.textEffect, selectedTemplate.accent), color: design.textEffect === "gradient" ? "transparent" : selectedTemplate.accent, fontSize: isSquare ? "clamp(48px, 12vw, 100px)" : "clamp(56px, 14vw, 126px)", fontWeight: design.fontWeight, letterSpacing: `${design.letterSpacing - 0.04}em`, textShadow: design.textEffect === "none" ? `0 4px 30px ${selectedTemplate.accent}44` : effectStyle(design.textEffect, selectedTemplate.accent).textShadow }}>
                          2027
                        </h2>
                        <span className={`${isSquare ? "mb-0" : "mb-3"} text-[9px] uppercase tracking-[0.34em] opacity-75`}>A new year · a new beginning</span>
                        <p className="w-full max-w-[420px] whitespace-pre-wrap break-words" style={{ ...effectStyle(design.textEffect, design.textColor), color: design.textEffect === "gradient" ? "transparent" : design.textColor, fontFamily: selectedFont, fontSize: `clamp(12px, ${Math.min(design.fontSize, design.message.length > 200 ? isSquare ? 12 : 14 : design.message.length > 135 ? 17 : 38) / 5}vw, ${Math.min(design.fontSize, design.message.length > 200 ? isSquare ? 12 : 14 : design.message.length > 135 ? 17 : 38)}px)`, fontWeight: design.fontWeight, letterSpacing: `${design.letterSpacing / 10}em`, lineHeight: isSquare ? Math.min(design.lineHeight, 1.2) : design.lineHeight, opacity: design.textOpacity / 100 }}>
                          {design.message || "Your heartfelt message will appear here."}
                        </p>
                        <div className={`${isSquare ? "mt-0" : "mt-4"} flex items-center gap-2`}>
                          <span className="text-sm" style={{ color: selectedTemplate.accent }}>✦</span>
                          <span className="h-px w-9 opacity-60" style={{ backgroundColor: selectedTemplate.accent }} />
                          <span className="text-sm" style={{ color: selectedTemplate.accent }}>✦</span>
                        </div>
                        {design.sender.trim() && <p className={`${isSquare ? "mt-0" : "mt-2"} max-w-full break-words text-xs tracking-wide opacity-85 sm:text-sm`}>With love, {design.sender.trim()}</p>}
                      </>
                    )}
                  </div>
                  <div className="pointer-events-none absolute bottom-5 right-7 z-20 text-[9px] uppercase tracking-[0.28em] opacity-45">HELLO 2027</div>
                  {selectedLayer && <div data-editor-ui="selection" className="pointer-events-none absolute inset-0 z-30 rounded-[26px] ring-2 ring-gold/25" />}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={() => void download("png")} disabled={exporting}>{exporting ? "Preparing…" : "Download PNG"}</Button>
              <Button size="sm" variant="secondary" onClick={() => void download("jpg")} disabled={exporting}>Download JPG</Button>
              <Button size="sm" variant="secondary" onClick={shareWhatsApp}>WhatsApp</Button>
              <Button size="sm" variant="secondary" onClick={() => void shareCard()}>Share design link</Button>
              <Button size="sm" variant="ghost" onClick={() => void copyMessage()}>Copy message</Button>
            </div>
            <p aria-live="polite" className="mt-2 min-h-5 text-xs text-white/50">{status || "Share links include the text and design settings; private photo uploads stay on this device. Animated exports are not included in static PNG/JPG."}</p>

            {!showEditor && <Button size="sm" variant="secondary" className="mt-2" onClick={() => setShowEditor(true)}>Return to editor</Button>}

            <details className="mt-4 rounded-xl border border-white/10 bg-white/[0.025] p-3">
              <summary className="cursor-pointer text-xs font-semibold text-white/70">Animated preview & save details</summary>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="flex items-center justify-between gap-4 text-xs text-white/55">
                  <span>Floating artwork</span>
                  <input type="checkbox" checked={animationsEnabled} onChange={(event) => setAnimationsEnabled(event.target.checked)} className="h-4 w-4 accent-[#ffd166]" />
                </label>
                <label className="flex items-center justify-between gap-4 text-xs text-white/55">
                  <span>3D tilt preview</span>
                  <input type="checkbox" checked={tiltEnabled} onChange={(event) => setTiltEnabled(event.target.checked)} className="h-4 w-4 accent-[#ffd166]" />
                </label>
                {reducedMotion && <p className="text-[11px] text-white/35">Reduced-motion preference is active; decorative motion is paused.</p>}
                <p className="text-[11px] text-white/35">Local storage is used for draft text, stickers, favorites and named designs. Photo files are never saved there or included in share links.</p>
              </div>
            </details>
          </div>
        </div>
      </Container>
    </section>
  );
}
