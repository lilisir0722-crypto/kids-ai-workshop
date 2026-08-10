/**
 * Tide-creature parts — exaggerated silhouettes so species/tails read at pond size.
 * Placeholders: {body} {fin} {glow}
 * Constraint: no crown spikes / tall vertical triangles (read as paper planes).
 */

export const PARTS_VIEWBOX = "0 0 160 120";

export const PART_ANCHORS = {
  tail: [112, 60] as const,
  /** Mid-flank pectoral fins — never on the crown. */
  finUpper: [56, 50] as const,
  finLower: [56, 70] as const,
  crest: [72, 28] as const,
  eye: [38, 56] as const,
};

const STROKE = `stroke="#1a2e28" stroke-width="2.2" stroke-linejoin="round"`;

export const BODY_PARTS: Record<string, string> = {
  tidekit: `
    <g id="part-body-tidekit">
      <!-- Waisted fish: longer mid, soft belly — morph scale exaggerates further -->
      <path fill="{body}" ${STROKE} d="M20 60
        C22 40, 40 30, 62 32
        C84 34, 104 40, 118 50
        C128 56, 130 60, 128 64
        C122 76, 100 86, 74 88
        C50 90, 30 82, 22 68
        C18 62, 18 60, 20 60 Z"/>
      <path fill="{body}" opacity="0.35" d="M36 66
        C52 78, 84 80, 110 68
        C96 74, 64 76, 40 68 Z"/>
      <ellipse fill="{glow}" opacity="0.4" cx="68" cy="46" rx="26" ry="10"/>
      <path fill="none" stroke="#1a2e28" stroke-width="1.5" opacity="0.3"
        d="M42 50 Q74 42 104 54"/>
    </g>`,
  sparkray: `
    <g id="part-body-sparkray">
      <path fill="{fin}" opacity="0.45" ${STROKE}
        d="M50 60 C28 54, 12 56, 8 60 C12 64, 28 66, 50 60 Z"/>
      <path fill="{fin}" opacity="0.45" ${STROKE}
        d="M100 60 C122 54, 142 56, 150 60 C142 64, 122 66, 100 60 Z"/>
      <path fill="{body}" ${STROKE} d="M24 60
        C40 44, 88 42, 126 60
        C88 78, 40 76, 24 60 Z"/>
      <path fill="none" stroke="#1a2e28" stroke-width="1.8" opacity="0.35"
        d="M34 60 Q78 50 118 60 M34 60 Q78 70 118 60"/>
      <ellipse fill="{glow}" opacity="0.32" cx="72" cy="56" rx="24" ry="8"/>
    </g>`,
  shellfin: `
    <g id="part-body-shellfin">
      <path fill="{body}" ${STROKE} d="M28 64
        C36 40, 70 36, 102 44
        C118 50, 124 64, 114 80
        C98 98, 56 100, 34 84
        C26 74, 24 68, 28 64 Z"/>
      <path fill="none" stroke="#1a2e28" stroke-width="2" opacity="0.42"
        d="M48 56 Q78 50 106 58
           M46 68 Q78 62 108 70
           M50 80 Q78 76 104 82"/>
      <ellipse fill="{glow}" opacity="0.3" cx="66" cy="54" rx="18" ry="10"/>
    </g>`,
  lantern: `
    <g id="part-body-lantern">
      <path fill="{body}" ${STROKE} d="M32 52
        C26 28, 58 16, 94 30
        C116 40, 126 56, 120 74
        C110 98, 70 104, 42 90
        C28 80, 28 64, 32 52 Z"/>
      <path fill="{fin}" opacity="0.75"
        d="M34 80 C42 92, 58 94, 70 86 C56 90, 42 86, 34 80 Z"/>
      <ellipse fill="{glow}" opacity="0.38" cx="68" cy="46" rx="20" ry="12"/>
    </g>`,
  bubbler: `
    <g id="part-body-bubbler">
      <circle fill="{glow}" opacity="0.22" cx="74" cy="56" r="48"/>
      <circle fill="{body}" ${STROKE} cx="74" cy="56" r="38"/>
      <path fill="{fin}" ${STROKE} opacity="0.8"
        d="M42 82 Q74 108 106 82 Q74 96 42 82 Z"/>
      <path fill="{fin}" opacity="0.35"
        d="M48 86 Q74 104 100 86 Q74 94 48 86 Z"/>
      <circle fill="{glow}" opacity="0.45" cx="58" cy="44" r="13"/>
      <circle fill="#ffffff" opacity="0.4" cx="56" cy="42" r="5"/>
    </g>`,
};

/** Tails extend rearward (+x). Keep vertical span modest. */
export const TAIL_PARTS: Record<string, string> = {
  triangle: `
    <g id="part-tail-triangle">
      <path fill="{fin}" opacity="0.35" ${STROKE} d="M0 -7 L44 0 L0 7 Z"/>
      <path fill="{fin}" ${STROKE} d="M0 -4.5 L34 0 L0 4.5 Z"/>
    </g>`,
  fan: `
    <g id="part-tail-fan">
      <path fill="{fin}" opacity="0.35" ${STROKE}
        d="M0 0 Q20 -20 48 -16 Q30 0 48 16 Q20 20 0 0 Z"/>
      <path fill="{fin}" ${STROKE}
        d="M0 0 Q18 -14 40 -12 Q26 0 40 12 Q18 14 0 0 Z"/>
      <path fill="none" stroke="#1a2e28" stroke-width="1.5" opacity="0.45"
        d="M8 0 L36 -8 M8 0 L40 0 M8 0 L36 8"/>
    </g>`,
  crescent: `
    <g id="part-tail-crescent">
      <path fill="{fin}" opacity="0.35" ${STROKE}
        d="M0 -11 Q44 0 0 11 Q24 0 0 -11 Z"/>
      <path fill="{fin}" ${STROKE}
        d="M0 -7 Q34 0 0 7 Q18 0 0 -7 Z"/>
    </g>`,
  forked: `
    <g id="part-tail-forked">
      <path fill="{fin}" opacity="0.35" ${STROKE} d="M0 0 L46 -14 L16 0 L46 14 Z"/>
      <path fill="{fin}" ${STROKE} d="M0 0 L38 -10 L14 0 Z"/>
      <path fill="{fin}" ${STROKE} d="M0 0 L38 10 L14 0 Z"/>
    </g>`,
  // One long streamer (飘带) — single tip, wavy; never a V-fork like forked.
  ribbon: `
    <g id="part-tail-ribbon">
      <path fill="{fin}" opacity="0.32" ${STROKE}
        d="M0 -3
           C14 -10, 28 -2, 42 -12
           C54 -20, 66 -8, 78 -16
           C80 -14, 80 -10, 78 -8
           C66 -2, 54 -10, 42 -2
           C28 6, 14 2, 0 3 Z"/>
      <path fill="{fin}" ${STROKE}
        d="M0 -2
           C12 -8, 26 -1, 40 -10
           C52 -17, 64 -6, 74 -12
           C76 -10, 76 -7, 74 -6
           C64 -1, 52 -8, 40 -1
           C26 5, 12 2, 0 2 Z"/>
      <path fill="none" stroke="{fin}" stroke-width="2.4" stroke-linecap="round" opacity="0.7"
        d="M8 0 C22 -6, 36 2, 50 -6 C60 -12, 68 -2, 74 -8"/>
    </g>`,
};

/** Horizontal pectorals (root 0,0 → left toward head). */
export const FIN_PARTS: Record<string, string> = {
  small: `
    <g id="part-fin-small">
      <path fill="{fin}" opacity="0.4" ${STROKE} d="M0 0 Q-16 -7 -26 -2 Q-14 5 0 0 Z"/>
      <path fill="{fin}" ${STROKE} d="M0 0 Q-12 -5 -20 -1 Q-10 4 0 0 Z"/>
    </g>`,
  medium: `
    <g id="part-fin-medium">
      <path fill="{fin}" opacity="0.4" ${STROKE} d="M0 0 Q-22 -9 -36 -2 Q-18 7 0 0 Z"/>
      <path fill="{fin}" ${STROKE} d="M0 0 Q-18 -6 -28 -1 Q-14 5 0 0 Z"/>
      <path fill="none" stroke="#1a2e28" stroke-width="1.2" opacity="0.35"
        d="M-4 0 L-24 -2"/>
    </g>`,
  large: `
    <g id="part-fin-large">
      <path fill="{fin}" opacity="0.35" ${STROKE} d="M0 0 Q-28 -11 -46 -2 Q-22 9 0 0 Z"/>
      <path fill="{fin}" ${STROKE} d="M0 0 Q-24 -8 -38 -1 Q-18 6 0 0 Z"/>
      <path fill="none" stroke="#1a2e28" stroke-width="1.2" opacity="0.35"
        d="M-4 0 L-30 -3 M-4 1 L-28 2"/>
    </g>`,
};

/** Fallback when morph floats missing (old pond rows). */
export const TAIL_SCALE_X: Record<string, number> = {
  short: 0.72,
  medium: 1.05,
  long: 1.7,
};

export const BODY_SCALE_Y: Record<string, number> = {
  slim: 0.72,
  round: 1,
  plump: 1.3,
};

export const BODY_SCALE_X: Record<string, number> = {
  slim: 1.3,
  round: 1,
  plump: 0.88,
};

export const FIN_SCALE: Record<string, number> = {
  small: 0.68,
  medium: 1.05,
  large: 1.72,
};
