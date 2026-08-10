import type { CreatureAppearance } from "@/lib/types";
import { buildPaintedParts } from "@/lib/creatureParts/recolor";

type Props = {
  appearance: CreatureAppearance;
  size?: number;
  label?: string;
  score?: number;
  flip?: boolean;
};

const EYE_R = { small: 3.2, medium: 5.2, big: 11 } as const;

function OverlayDetails({
  appearance,
  glowColor,
  finColor,
}: {
  appearance: CreatureAppearance;
  glowColor: string;
  finColor: string;
}) {
  const eyeR = EYE_R[appearance.eye_size ?? "medium"] ?? EYE_R.medium;
  const belly = appearance.belly ?? "plain";
  const pattern = appearance.pattern;
  const species = appearance.species || "tidekit";
  const bigEye = (appearance.eye_size ?? "medium") === "big";

  function drawEye(cx: number, cy: number, r: number) {
    return (
      <g key={`${cx}-${cy}`}>
        {bigEye ? (
          <circle cx={cx} cy={cy} r={r * 1.22} fill="#f7f0e4" opacity={0.95} />
        ) : null}
        <circle cx={cx} cy={cy} r={r} fill="#1a2e28" />
        <circle
          cx={cx - r * 0.28}
          cy={cy - r * 0.28}
          r={r * 0.35}
          fill="#f7f0e4"
        />
        {bigEye ? (
          <circle cx={cx + r * 0.2} cy={cy + r * 0.22} r={r * 0.12} fill="#f7f0e4" opacity={0.7} />
        ) : null}
      </g>
    );
  }

  return (
    <g>
      {/* Eyes — bubbler gets two */}
      {species === "bubbler" ? (
        <>
          {drawEye(58, 54, eyeR)}
          {drawEye(78, 54, eyeR * 0.85)}
        </>
      ) : (
        drawEye(40, 56, eyeR)
      )}

      {belly === "heart" ? (
        <path
          d="M70 68 c0-3 4-3 4 0 c0-3 4-3 4 0 c0 4-4 7-4 7 s-4-3-4-7"
          fill="#f472b6"
          opacity={0.9}
        />
      ) : null}
      {belly === "stripe" ? (
        <path d="M54 74 Q72 82 90 74" stroke={finColor} strokeWidth="2.4" fill="none" opacity={0.7} />
      ) : null}
      {belly === "freckles" ? (
        <g fill={finColor} opacity={0.7}>
          <circle cx="64" cy="72" r="1.8" />
          <circle cx="74" cy="76" r="1.5" />
          <circle cx="84" cy="72" r="1.6" />
        </g>
      ) : null}

      {pattern === "spots" || pattern === "dots" ? (
        <g fill={finColor} opacity={0.8}>
          <circle cx="58" cy="52" r="3.5" />
          <circle cx="78" cy="62" r="3" />
          <circle cx="86" cy="48" r="2.5" />
        </g>
      ) : null}
      {pattern === "stripes" ? (
        <g stroke={finColor} strokeWidth="2.4" fill="none" opacity={0.75}>
          <path d="M48 44 Q72 52 96 44" />
          <path d="M48 58 Q72 66 96 58" />
          <path d="M50 70 Q72 76 92 70" />
        </g>
      ) : null}
      {pattern === "scales" ? (
        <g stroke={finColor} strokeWidth="1.1" fill="none" opacity={0.45}>
          <path d="M54 48 q5 5 0 10" />
          <path d="M66 44 q5 5 0 10" />
          <path d="M78 48 q5 5 0 10" />
          <path d="M60 60 q5 5 0 10" />
          <path d="M72 62 q5 5 0 10" />
        </g>
      ) : null}

      {/* Flank accents only — never crown spikes (read as paper planes at pond size) */}
      {appearance.accessory === "shell" ? (
        <path d="M96 62 Q108 54 118 66 Q106 72 96 62" fill="#e8d5b5" stroke="#c4a484" />
      ) : null}
      {appearance.accessory === "pearl" ? (
        <circle cx="98" cy="66" r="5" fill="#f8fafc" stroke="#e2e8f0" />
      ) : null}
      {appearance.accessory === "coral" ? (
        <g stroke="#f97316" strokeWidth="2.2" fill="none" strokeLinecap="round">
          <path d="M100 70 h10" />
          <path d="M108 70 l4 -5" />
          <path d="M108 70 l4 5" />
        </g>
      ) : null}

      {appearance.sparkle ? (
        <g className="tide-sparkle">
          <circle cx="22" cy="44" r="2.2" fill={glowColor} />
          <circle cx="104" cy="34" r="1.8" fill="#fff" />
          <circle cx="112" cy="66" r="2" fill={glowColor} />
        </g>
      ) : null}

      {species === "bubbler" || appearance.accessory === "bubble" ? (
        <g className="tide-bubbles" fill={glowColor} opacity={0.55}>
          <circle cx="28" cy="84" r="3" />
          <circle cx="20" cy="70" r="2" />
          <circle cx="32" cy="58" r="1.6" />
        </g>
      ) : null}
    </g>
  );
}

/** Assembles catalog SVG parts + lightweight code overlays. */
export function TideCreatureParts({
  appearance,
  size = 72,
  label,
  score,
  flip = false,
}: Props) {
  const s = size * (appearance.size || 1);
  const painted = buildPaintedParts(appearance);
  const { keys, anchors, colors, bodyHtml, tailHtml, finHtml } = painted;
  const glow = appearance.pattern === "glow" || appearance.sparkle;
  const tallish = keys.bodyScaleY > 1.2 || keys.species === "bubbler" || keys.species === "lantern";
  // Push tail root back when body is stretched, so long tails don't sit under the belly.
  const [baseTx, ty] = anchors.tail;
  const tx = baseTx + Math.max(0, (keys.bodyScaleX - 1) * 36);
  const [fux, fuy] = anchors.finUpper;
  const [flx, fly] = anchors.finLower;
  // Tail local paths reach ~x=58 (ribbon); without a wider viewBox they clip at 160.
  const tailLocalReach =
    keys.tailShape === "ribbon" ? 78 : keys.tailShape === "fan" ? 50 : 46;
  const tailTipX = tx + tailLocalReach * keys.tailScaleX;
  const padL = Math.max(0, Math.ceil((keys.bodyScaleX - 1) * 48));
  const padR = Math.max(0, Math.ceil(tailTipX - 152));
  const padY = tallish ? 10 : Math.max(0, Math.ceil((keys.bodyScaleY - 1) * 20));
  const viewW = 160 + padL + padR;
  const viewH = 120 + padY * 2;
  const viewBox = `${-padL} ${-padY} ${viewW} ${viewH}`;
  const svgW = s * (viewW / 100);
  const svgH = s * (viewH / 100);
  const wagClass =
    keys.species === "bubbler" || keys.species === "shellfin"
      ? "tide-tail-wag-slow"
      : keys.species === "tidekit" || appearance.motion === "dash"
        ? "tide-tail-wag-fast"
        : "";
  const uid = `${appearance.name}-${colors.body}-${keys.species}`.replace(/[^a-zA-Z0-9-]/g, "");
  // Sparkray already has wing planes in the body part — skip extra pectorals.
  const showPectorals = keys.species !== "sparkray" && keys.species !== "bubbler";

  return (
    <div
      className="relative inline-flex flex-col items-center overflow-visible"
      style={{ width: svgW }}
    >
      <svg
        width={svgW}
        height={svgH}
        viewBox={viewBox}
        className={`overflow-visible ${flip ? "-scale-x-100" : ""}`.trim()}
        aria-hidden
      >
        <defs>
          <radialGradient id={`parts-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={colors.glow} stopOpacity="0.85" />
            <stop offset="100%" stopColor={colors.glow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`parts-shine-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {glow ? (
          <ellipse
            cx="72"
            cy="60"
            rx={keys.species === "sparkray" || keys.species === "bubbler" || keys.bodyScaleX > 1.15 ? 70 : 56}
            ry="42"
            fill={`url(#parts-glow-${uid})`}
            className={appearance.sparkle ? "tide-glow-pulse" : undefined}
          />
        ) : null}

        {/* Position on outer <g>; animate on inner — CSS transform must not clobber SVG translate */}
        {showPectorals ? (
          <>
            <g
              transform={`translate(${flx} ${fly}) scale(${keys.finScale} ${-keys.finScale})`}
            >
              <g
                className="tide-fin-flutter"
                dangerouslySetInnerHTML={{ __html: finHtml }}
              />
            </g>
            <g
              transform={`translate(${fux} ${fuy}) scale(${keys.finScale} ${keys.finScale})`}
            >
              <g
                className="tide-fin-flutter"
                dangerouslySetInnerHTML={{ __html: finHtml }}
              />
            </g>
          </>
        ) : null}
        <g transform={`translate(${tx} ${ty}) scale(${keys.tailScaleX} 1)`}>
          <g
            className={`tide-tail-wag ${wagClass}`.trim()}
            dangerouslySetInnerHTML={{ __html: tailHtml }}
          />
        </g>
        <g
          opacity={keys.bodyOpacity}
          transform={`translate(80 60) scale(${keys.bodyScaleX} ${keys.bodyScaleY}) translate(-80 -60)`}
        >
          <g
            className="tide-body-undulate"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        </g>

        {appearance.skin === "shiny" ? (
          <ellipse cx="58" cy="50" rx="16" ry="9" fill={`url(#parts-shine-${uid})`} />
        ) : null}

        <OverlayDetails
          appearance={appearance}
          glowColor={colors.glow}
          finColor={colors.fin}
        />
      </svg>
      {label ? (
        <p className="mt-0.5 max-w-[9rem] truncate text-center text-[10px] font-medium text-paper/95 drop-shadow">
          {label}
          {typeof score === "number" ? ` · ${score}` : ""}
        </p>
      ) : null}
    </div>
  );
}
