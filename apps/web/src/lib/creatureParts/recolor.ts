import type { CreatureAppearance } from "@/lib/types";
import {
  BODY_PARTS,
  BODY_SCALE_X,
  BODY_SCALE_Y,
  FIN_PARTS,
  FIN_SCALE,
  PART_ANCHORS,
  TAIL_PARTS,
  TAIL_SCALE_X,
} from "@/lib/creatureParts/catalog";

const HEX = /^#[0-9a-fA-F]{6}$/;

function safeHex(value: string | undefined, fallback: string): string {
  return value && HEX.test(value) ? value : fallback;
}

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

function morphOr(
  value: number | undefined,
  fallback: number,
  lo: number,
  hi: number,
) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return clamp(value, lo, hi);
  }
  return fallback;
}

export function paintPart(
  markup: string,
  colors: { body: string; fin: string; glow: string },
): string {
  return markup
    .replaceAll("{body}", colors.body)
    .replaceAll("{fin}", colors.fin)
    .replaceAll("{glow}", colors.glow);
}

export function resolvePartKeys(appearance: CreatureAppearance) {
  const species = appearance.species && BODY_PARTS[appearance.species]
    ? appearance.species
    : "tidekit";
  const tailShape =
    appearance.tail_shape && TAIL_PARTS[appearance.tail_shape]
      ? appearance.tail_shape
      : "triangle";
  const finSize =
    appearance.fin_size && FIN_PARTS[appearance.fin_size]
      ? appearance.fin_size
      : "medium";
  const tailLength = appearance.tail_length ?? "medium";
  const bodyShape = appearance.body_shape ?? "round";

  const bodyScaleX = morphOr(
    appearance.aspect,
    BODY_SCALE_X[bodyShape] ?? 1,
    0.65,
    1.65,
  );
  const bodyScaleY = morphOr(
    appearance.girth,
    BODY_SCALE_Y[bodyShape] ?? 1,
    0.6,
    1.6,
  );
  const tailScaleX = morphOr(
    appearance.tail_span,
    TAIL_SCALE_X[tailLength] ?? 1,
    0.5,
    2.1,
  );
  const finScale = morphOr(
    appearance.fin_span,
    FIN_SCALE[finSize] ?? 1,
    0.5,
    1.8,
  );

  return {
    species,
    tailShape,
    finSize,
    bodyScaleX,
    bodyScaleY,
    tailScaleX,
    finScale,
    bodyOpacity: appearance.skin === "soft" ? 0.75 : 1,
  };
}

export function buildPaintedParts(appearance: CreatureAppearance) {
  const colors = {
    body: safeHex(appearance.body_color, "#3a9b6a"),
    fin: safeHex(appearance.fin_color, "#7ec8d3"),
    glow: safeHex(appearance.glow_color, appearance.fin_color || "#7ec8d3"),
  };
  const keys = resolvePartKeys(appearance);
  return {
    colors,
    keys,
    anchors: PART_ANCHORS,
    bodyHtml: paintPart(BODY_PARTS[keys.species], colors),
    tailHtml: paintPart(TAIL_PARTS[keys.tailShape], colors),
    finHtml: paintPart(FIN_PARTS[keys.finSize], colors),
  };
}

export function partsCatalogComplete(): boolean {
  return (
    Object.keys(BODY_PARTS).length >= 5 &&
    Object.keys(TAIL_PARTS).length >= 5 &&
    Object.keys(FIN_PARTS).length >= 3
  );
}
