import type { ReactNode } from "react";
import type { CreatureAppearance } from "@/lib/types";

type Props = {
  appearance: CreatureAppearance;
  size?: number;
  label?: string;
  score?: number;
  flip?: boolean;
};

const TAIL_LEN = { short: 0.65, medium: 1, long: 1.55 } as const;
const BODY_RX = { slim: 34, round: 42, plump: 50 } as const;
const BODY_RY = { slim: 20, round: 28, plump: 36 } as const;
const FIN_RX = { small: 9, medium: 14, large: 28 } as const;
const FIN_RY = { small: 7, medium: 10, large: 18 } as const;
const EYE_R = { small: 3.2, medium: 5.2, big: 11 } as const;

type Len = keyof typeof TAIL_LEN;

function TailGeneric({
  shape,
  length,
  baseX,
  midY,
  finColor,
  originX,
  wagClass = "",
}: {
  shape: string;
  length: Len;
  baseX: number;
  midY: number;
  finColor: string;
  originX: number;
  wagClass?: string;
}) {
  const mul = TAIL_LEN[length] ?? 1;
  const tip = baseX + 28 * mul;
  const style = { transformOrigin: `${originX}px ${midY}px` } as const;
  const wag = `tide-tail-wag ${wagClass}`.trim();

  // Inner group owns CSS wag — keep style transformOrigin on the animated node.
  const wrap = (nodes: ReactNode) => (
    <g className={wag} style={style}>
      {nodes}
    </g>
  );

  if (shape === "forked") {
    return wrap(
      <>
        <path
          className="tide-membrane"
          d={`M${baseX} ${midY} L${tip + 2 * mul} ${midY - 12 * mul} L${baseX + 8} ${midY} L${tip + 2 * mul} ${midY + 12 * mul} Z`}
          fill={finColor}
          opacity={0.35}
        />
        <path d={`M${baseX} ${midY} L${tip} ${midY - 10 * mul} L${baseX + 10 * mul} ${midY} Z`} fill={finColor} opacity={0.95} />
        <path d={`M${baseX} ${midY} L${tip} ${midY + 10 * mul} L${baseX + 10 * mul} ${midY} Z`} fill={finColor} opacity={0.95} />
      </>,
    );
  }
  if (shape === "crescent") {
    return wrap(
      <>
        <path
          className="tide-membrane"
          d={`M${baseX} ${midY - 10}
             Q${tip + 6 * mul} ${midY} ${baseX} ${midY + 10}
             Q${baseX + 14 * mul} ${midY} ${baseX} ${midY - 10} Z`}
          fill={finColor}
          opacity={0.4}
        />
        <path
          d={`M${baseX} ${midY - 8}
             Q${tip + 2 * mul} ${midY} ${baseX} ${midY + 8}
             Q${baseX + 12 * mul} ${midY} ${baseX} ${midY - 8} Z`}
          fill={finColor}
          opacity={0.95}
        />
      </>,
    );
  }
  if (shape === "fan") {
    return wrap(
      <g fill={finColor}>
        <path
          className="tide-membrane"
          d={`M${baseX} ${midY}
             Q${baseX + 10 * mul} ${midY - 16 * mul} ${tip + 2} ${midY - 14 * mul}
             Q${baseX + 16 * mul} ${midY} ${tip + 2} ${midY + 14 * mul}
             Q${baseX + 10 * mul} ${midY + 16 * mul} ${baseX} ${midY} Z`}
          opacity={0.38}
        />
        <path
          d={`M${baseX} ${midY}
             Q${baseX + 8 * mul} ${midY - 12 * mul} ${tip} ${midY - 12 * mul}
             Q${baseX + 14 * mul} ${midY} ${tip} ${midY + 12 * mul}
             Q${baseX + 8 * mul} ${midY + 12 * mul} ${baseX} ${midY} Z`}
          opacity={0.92}
        />
        <path d={`M${baseX + 6} ${midY} L${tip - 2} ${midY - 8 * mul}`} stroke={finColor} strokeWidth="1.1" opacity={0.45} fill="none" />
        <path d={`M${baseX + 6} ${midY} L${tip - 2} ${midY + 8 * mul}`} stroke={finColor} strokeWidth="1.1" opacity={0.45} fill="none" />
        <path d={`M${baseX + 6} ${midY} L${tip} ${midY}`} stroke={finColor} strokeWidth="1" opacity={0.35} fill="none" />
      </g>,
    );
  }
  if (shape === "ribbon") {
    // Single long streamer (one tip). Avoid upper+lower lobes that read as forked.
    const tipX = tip + 10 * mul;
    return wrap(
      <g fill={finColor}>
        <path
          className="tide-membrane"
          d={`M${baseX} ${midY - 2.5}
             C${baseX + 14 * mul} ${midY - 9}, ${baseX + 28 * mul} ${midY - 1}, ${baseX + 42 * mul} ${midY - 11}
             C${baseX + 54 * mul} ${midY - 18}, ${baseX + 66 * mul} ${midY - 6}, ${tipX} ${midY - 14}
             C${tipX + 2 * mul} ${midY - 12}, ${tipX + 2 * mul} ${midY - 8}, ${tipX} ${midY - 6}
             C${baseX + 66 * mul} ${midY}, ${baseX + 54 * mul} ${midY - 8}, ${baseX + 42 * mul} ${midY}
             C${baseX + 28 * mul} ${midY + 6}, ${baseX + 14 * mul} ${midY + 2}, ${baseX} ${midY + 2.5} Z`}
          opacity={0.35}
        />
        <path
          d={`M${baseX} ${midY - 2}
             C${baseX + 12 * mul} ${midY - 7}, ${baseX + 26 * mul} ${midY}, ${baseX + 40 * mul} ${midY - 9}
             C${baseX + 52 * mul} ${midY - 15}, ${baseX + 64 * mul} ${midY - 4}, ${tipX - 4 * mul} ${midY - 10}
             C${tipX - 2 * mul} ${midY - 8}, ${tipX - 2 * mul} ${midY - 5}, ${tipX - 4 * mul} ${midY - 4}
             C${baseX + 64 * mul} ${midY}, ${baseX + 52 * mul} ${midY - 6}, ${baseX + 40 * mul} ${midY}
             C${baseX + 26 * mul} ${midY + 5}, ${baseX + 12 * mul} ${midY + 2}, ${baseX} ${midY + 2} Z`}
          opacity={0.95}
        />
        <path
          d={`M${baseX + 8 * mul} ${midY}
             C${baseX + 22 * mul} ${midY - 5}, ${baseX + 36 * mul} ${midY + 2}, ${baseX + 50 * mul} ${midY - 5}
             C${baseX + 60 * mul} ${midY - 10}, ${baseX + 68 * mul} ${midY}, ${tipX - 6 * mul} ${midY - 6}`}
          fill="none"
          stroke={finColor}
          strokeWidth={1.8}
          strokeLinecap="round"
          opacity={0.65}
        />
      </g>,
    );
  }
  // default triangle — low vertical span so it doesn't read as a crown spike
  return wrap(
    <>
      <path
        className="tide-membrane"
        d={`M${baseX} ${midY - 7} L${tip + 4 * mul} ${midY} L${baseX} ${midY + 7} Z`}
        fill={finColor}
        opacity={0.35}
      />
      <path
        d={`M${baseX} ${midY - 5} L${tip} ${midY} L${baseX} ${midY + 5} Z`}
        fill={finColor}
        opacity={0.95}
      />
    </>,
  );
}

function Crest(_props: {
  kind: string;
  finColor: string;
  glowColor: string;
  anchorX: number;
  anchorY: number;
}) {
  // Head ornaments intentionally disabled — cluttered the pond.
  return null;
}

function Eye({
  cx,
  cy,
  r,
}: {
  cx: number;
  cy: number;
  r: number;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 1.15} fill="#0b1a16" opacity={0.25} />
      <circle cx={cx} cy={cy} r={r} fill="#1a2e28" />
      <circle cx={cx - r * 0.28} cy={cy - r * 0.28} r={r * 0.35} fill="#f7f0e4" />
      <circle cx={cx + r * 0.15} cy={cy + r * 0.1} r={r * 0.12} fill="#f7f0e4" opacity={0.5} />
    </g>
  );
}

function Mouth({
  x,
  y,
  finColor,
  smile = true,
}: {
  x: number;
  y: number;
  finColor: string;
  smile?: boolean;
}) {
  return smile ? (
    <path
      d={`M${x} ${y} q${6} ${5} ${12} 0`}
      stroke={finColor}
      strokeWidth="1.6"
      fill="none"
      strokeLinecap="round"
      opacity={0.75}
    />
  ) : (
    <ellipse cx={x + 4} cy={y + 1} rx="4" ry="2.2" fill="#1a2e28" opacity={0.55} />
  );
}

function Gills({ x, y, finColor }: { x: number; y: number; finColor: string }) {
  return (
    <g stroke={finColor} strokeWidth="1.3" fill="none" opacity={0.45} strokeLinecap="round">
      <path d={`M${x} ${y - 6} q4 6 0 12`} />
      <path d={`M${x + 5} ${y - 5} q3.5 5 0 10`} />
      <path d={`M${x + 10} ${y - 4} q3 4 0 8`} />
    </g>
  );
}

/** Five strongly different geometric body plans. */
function SpeciesBody({
  species,
  bodyColor,
  finColor,
  glowColor,
  bodyRx,
  bodyRy,
  opacity,
  shineId,
  skin,
  tailShape,
  tailLen,
  finRx,
  finRy,
  dorsal,
  eyeR,
  crest,
  pattern,
  belly,
  wagClass,
}: {
  species: string;
  bodyColor: string;
  finColor: string;
  glowColor: string;
  bodyRx: number;
  bodyRy: number;
  opacity: number;
  shineId: string;
  skin: string;
  tailShape: string;
  tailLen: Len;
  finRx: number;
  finRy: number;
  dorsal: string;
  eyeR: number;
  crest: string;
  pattern: string;
  belly: string;
  wagClass: string;
}) {
  // --- sparkray: flat wing planes (horizontal, not crown spikes) ---
  if (species === "sparkray") {
    const wing = 14 + finRx * 0.6;
    return (
      <g>
        <path
          className="tide-fin-flutter tide-membrane"
          d={`M58 52 L${24 - wing} ${52 - 6} L30 52 L${24 - wing} ${52 + 6} Z`}
          fill={finColor}
          opacity={0.4}
        />
        <path
          className="tide-fin-flutter"
          d={`M58 52 L${22 - wing} ${52 - 5} L32 52 L${22 - wing} ${52 + 5} Z`}
          fill={finColor}
          opacity={0.88}
        />
        <path
          className="tide-fin-flutter"
          d={`M70 52 L${108 + wing} ${52 - 4} L102 52 L${108 + wing} ${52 + 4} Z`}
          fill={finColor}
          opacity={0.75}
          style={{ animationDelay: "0.12s" }}
        />
        <g className="tide-body-undulate">
          <path
            d={`M${28} 52
               C${40} ${52 - bodyRy * 0.7}, ${70} ${52 - bodyRy * 0.55}, ${98} 52
               C${70} ${52 + bodyRy * 0.55}, ${40} ${52 + bodyRy * 0.7}, ${28} 52 Z`}
            fill={bodyColor}
            opacity={opacity}
          />
          <path
            d={`M34 52 Q62 ${52 - bodyRy * 0.35} 92 52`}
            stroke={finColor}
            strokeWidth="2"
            fill="none"
            opacity={0.45}
          />
          <path
            d={`M36 52 Q62 ${52 + bodyRy * 0.25} 90 52`}
            stroke={finColor}
            strokeWidth="1.2"
            fill="none"
            opacity={0.3}
          />
        </g>
        <TailGeneric
          shape={tailShape === "triangle" ? "ribbon" : tailShape}
          length={tailLen}
          baseX={96}
          midY={52}
          finColor={finColor}
          originX={96}
          wagClass={wagClass}
        />
        <Crest kind={crest} finColor={finColor} glowColor={glowColor} anchorX={58} anchorY={34} />
        <Eye cx={40} cy={48} r={eyeR} />
        <Mouth x={26} y={54} finColor={finColor} smile />
        {skin === "shiny" ? (
          <ellipse cx="50" cy="44" rx="16" ry="8" fill={`url(#${shineId})`} />
        ) : null}
        <BellyMarks kind={belly} finColor={finColor} cy={60} />
        <PatternMarks pattern={pattern} finColor={finColor} />
      </g>
    );
  }

  // --- bubbler: round jelly + short stub tail + membrane ---
  if (species === "bubbler") {
    const r = Math.max(bodyRx, bodyRy) * 1.02;
    return (
      <g>
        <ellipse
          cx="62"
          cy="52"
          rx={r * 1.18}
          ry={r * 1.1}
          fill={glowColor}
          opacity={0.2}
          className="tide-glow-pulse"
        />
        <g className="tide-body-undulate">
          <circle cx="62" cy="50" r={r} fill={bodyColor} opacity={opacity * 0.92} />
          <circle cx="62" cy="50" r={r * 0.78} fill={glowColor} opacity={0.12} />
          <path
            d={`M${62 - r * 0.7} ${50 + r * 0.55}
               Q62 ${50 + r * 1.15} ${62 + r * 0.7} ${50 + r * 0.55}
               Q62 ${50 + r * 0.75} ${62 - r * 0.7} ${50 + r * 0.55} Z`}
            fill={finColor}
            opacity={0.55}
          />
        </g>
        <TailGeneric
          shape={tailShape === "triangle" ? "crescent" : tailShape}
          length={tailLen === "long" ? "medium" : tailLen}
          baseX={62 + r * 0.75}
          midY={52}
          finColor={finColor}
          originX={62 + r * 0.75}
          wagClass={wagClass}
        />
        <g className="tide-fin-flutter" fill={finColor} opacity={0.7}>
          <ellipse cx={62 - r * 0.55} cy={50 - r * 0.15} rx={finRx * 0.7} ry={finRy * 0.8} />
          <ellipse cx={62 + r * 0.2} cy={50 - r * 0.55} rx={finRx * 0.55} ry={finRy * 0.65} />
        </g>
        <Crest kind={crest} finColor={finColor} glowColor={glowColor} anchorX={62} anchorY={50 - r * 0.55} />
        <Eye cx={52} cy={48} r={eyeR * 1.05} />
        <Eye cx={70} cy={48} r={eyeR * 0.85} />
        <Mouth x={58} y={58} finColor={finColor} smile />
        {skin === "shiny" ? (
          <ellipse cx="48" cy="40" rx="14" ry="10" fill={`url(#${shineId})`} />
        ) : null}
        <BellyMarks kind={belly} finColor={finColor} cy={62} />
        <g className="tide-bubbles" fill={glowColor} opacity={0.55}>
          <circle cx="24" cy="72" r="3.2" />
          <circle cx="18" cy="58" r="2.2" />
          <circle cx="28" cy="46" r="1.8" />
          <circle cx="34" cy="66" r="1.4" />
        </g>
        <PatternMarks pattern={pattern} finColor={finColor} />
      </g>
    );
  }

  // --- shellfin: armored oval + scalloped shell back ---
  if (species === "shellfin") {
    const bx = bodyRx * 1.05;
    const by = bodyRy * 0.88;
    return (
      <g>
        <path
          d={`M${62 - bx * 0.2} ${52 - by}
             Q${50} ${52 - by - 18} ${40} ${52 - by - 4}
             Q${52} ${52 - by - 22} ${62} ${52 - by - 16}
             Q${78} ${52 - by - 24} ${88} ${52 - by - 2}
             Q${76} ${52 - by - 14} ${70} ${52 - by} Z`}
          fill={finColor}
          opacity={0.95}
        />
        <g className="tide-body-undulate">
          <path
            d={`M${30} 54
               C${38} ${54 - by}, ${55} ${52 - by * 1.05}, ${78} 50
               C${92} 52, ${96} 58, ${90} 64
               C${78} ${64 + by * 0.55}, ${48} ${64 + by * 0.65}, ${32} 60
               C${28} 58, ${28} 56, ${30} 54 Z`}
            fill={bodyColor}
            opacity={opacity}
          />
          <g stroke={finColor} strokeWidth="1.4" fill="none" opacity={0.55}>
            <path d={`M48 ${52 - by * 0.2} Q62 ${52 - by * 0.7} 78 ${52 - by * 0.15}`} />
            <path d={`M46 ${52 + 2} Q62 ${52 - by * 0.25} 80 ${52 + 4}`} />
            <path d={`M48 ${52 + 12} Q64 ${52 + 6} 78 ${52 + 14}`} />
            <path d={`M50 ${52 + 20} Q64 ${52 + 16} 76 ${52 + 22}`} />
          </g>
        </g>
        <ellipse
          className="tide-fin-flutter"
          cx="44"
          cy={52 + by * 0.55}
          rx={finRx}
          ry={finRy * 0.85}
          fill={finColor}
          transform={`rotate(18 44 ${52 + by * 0.55})`}
        />
        <TailGeneric
          shape={tailShape === "triangle" ? "fan" : tailShape}
          length={tailLen}
          baseX={90}
          midY={56}
          finColor={finColor}
          originX={90}
          wagClass={wagClass}
        />
        <Crest kind={crest} finColor={finColor} glowColor={glowColor} anchorX={58} anchorY={52 - by} />
        <Eye cx={40} cy={52} r={eyeR} />
        <Mouth x={28} y={56} finColor={finColor} smile={false} />
        <Gills x={48} y={54} finColor={finColor} />
        {skin === "shiny" ? (
          <ellipse cx="50" cy="46" rx="12" ry="7" fill={`url(#${shineId})`} />
        ) : null}
        <BellyMarks kind={belly} finColor={finColor} cy={64} />
        <PatternMarks pattern={pattern} finColor={finColor} />
      </g>
    );
  }

  // --- lantern: deep-body angler, big head, trailing fin ---
  if (species === "lantern") {
    const by = bodyRy * 1.15;
    return (
      <g>
        {(crest === "none" || crest === "antenna") && (
          <Crest kind="antenna" finColor={finColor} glowColor={glowColor} anchorX={48} anchorY={36} />
        )}
        {crest !== "none" && crest !== "antenna" ? (
          <Crest kind={crest} finColor={finColor} glowColor={glowColor} anchorX={56} anchorY={34} />
        ) : null}
        <g className="tide-body-undulate">
          <path
            d={`M${34} 48
               C${30} ${48 - by}, ${48} ${48 - by * 1.1}, ${70} ${50 - by * 0.7}
               C${92} ${52 - by * 0.3}, ${100} 52, ${98} 58
               C${96} ${58 + by * 0.85}, ${70} ${60 + by}, ${46} ${58 + by * 0.7}
               C${34} ${56 + by * 0.3}, ${32} 54, ${34} 48 Z`}
            fill={bodyColor}
            opacity={opacity}
          />
          <path
            d={`M42 44 Q58 ${44 - by * 0.35} 78 48`}
            stroke={finColor}
            strokeWidth="1.2"
            fill="none"
            opacity={0.35}
          />
        </g>
        <g transform={`rotate(28 52 ${58 + by * 0.35})`}>
          <ellipse
            className="tide-fin-flutter"
            cx="52"
            cy={58 + by * 0.35}
            rx={finRx * 1.1}
            ry={finRy * 0.7}
            fill={finColor}
          />
        </g>
        <TailGeneric
          shape={tailShape}
          length={tailLen}
          baseX={96}
          midY={56}
          finColor={finColor}
          originX={96}
          wagClass={wagClass}
        />
        <Eye cx={42} cy={50} r={eyeR * 1.15} />
        <path
          d={`M34 62 Q42 70 52 64`}
          fill={finColor}
          opacity={0.55}
        />
        <Mouth x={28} y={54} finColor={finColor} smile={false} />
        <Gills x={50} y={56} finColor={finColor} />
        {skin === "shiny" ? (
          <ellipse cx="55" cy="44" rx="14" ry="8" fill={`url(#${shineId})`} />
        ) : null}
        <BellyMarks kind={belly} finColor={finColor} cy={66} />
        <PatternMarks pattern={pattern} finColor={finColor} />
      </g>
    );
  }

  // --- tidekit: classic streamlined fish with waist curve ---
  const bx = bodyRx;
  const by = bodyRy;
  return (
    <g>
      {/* Mid-flank pectorals — animate on inner g so CSS doesn't wipe SVG rotate */}
      <g transform="rotate(-8 50 48)">
        <ellipse
          className="tide-fin-flutter tide-membrane"
          cx="50"
          cy={48}
          rx={finRx * 1.15}
          ry={finRy * 0.55}
          fill={finColor}
          opacity={0.35}
        />
        <ellipse
          className="tide-fin-flutter"
          cx="50"
          cy={48}
          rx={finRx}
          ry={finRy * 0.5}
          fill={finColor}
        />
      </g>
      <g transform="rotate(8 52 58)">
        <ellipse
          className="tide-fin-flutter"
          cx="52"
          cy={58}
          rx={finRx * 0.95}
          ry={finRy * 0.5}
          fill={finColor}
          style={{ animationDelay: "0.15s" }}
        />
      </g>
      <g className="tide-body-undulate">
        <path
          d={`M${28} 52
             C${34} ${52 - by * 1.05}, ${50} ${52 - by}, ${72} ${52 - by * 0.75}
             C${88} ${52 - by * 0.35}, ${94} 48, ${96} 52
             C${94} 56, ${88} ${52 + by * 0.35}, ${72} ${52 + by * 0.75}
             C${50} ${52 + by}, ${34} ${52 + by * 1.05}, ${28} 52 Z`}
          fill={bodyColor}
          opacity={opacity}
        />
        <path
          d={`M34 46 Q58 40 82 48`}
          stroke={finColor}
          strokeWidth="1.1"
          fill="none"
          opacity={0.28}
        />
      </g>
      <TailGeneric
        shape={tailShape}
        length={tailLen}
        baseX={94}
        midY={52}
        finColor={finColor}
        originX={94}
        wagClass={wagClass}
      />
      <Crest kind={crest} finColor={finColor} glowColor={glowColor} anchorX={58} anchorY={52 - by} />
      <Eye cx={36} cy={48} r={eyeR} />
      <Mouth x={22} y={54} finColor={finColor} smile />
      <Gills x={44} y={52} finColor={finColor} />
      {skin === "shiny" ? (
        <ellipse cx="48" cy="42" rx={bx * 0.4} ry={by * 0.3} fill={`url(#${shineId})`} />
      ) : null}
      <BellyMarks kind={belly} finColor={finColor} cy={60} />
      <PatternMarks pattern={pattern} finColor={finColor} />
    </g>
  );
}

function BellyMarks({ kind, finColor, cy }: { kind: string; finColor: string; cy: number }) {
  if (kind === "heart") {
    return (
      <path
        d={`M58 ${cy - 2} c0-3 4-3 4 0 c0-3 4-3 4 0 c0 4-4 7-4 7 s-4-3-4-7`}
        fill="#f472b6"
        opacity={0.9}
      />
    );
  }
  if (kind === "stripe") {
    return (
      <path
        d={`M48 ${cy} Q62 ${cy + 6} 76 ${cy}`}
        stroke={finColor}
        strokeWidth="2.5"
        fill="none"
        opacity={0.7}
      />
    );
  }
  if (kind === "freckles") {
    return (
      <g fill={finColor} opacity={0.7}>
        <circle cx="54" cy={cy} r="1.8" />
        <circle cx="62" cy={cy + 4} r="1.5" />
        <circle cx="70" cy={cy} r="1.6" />
      </g>
    );
  }
  return null;
}

function PatternMarks({ pattern, finColor }: { pattern: string; finColor: string }) {
  if (pattern === "spots" || pattern === "dots") {
    return (
      <g fill={finColor} opacity={0.85}>
        <circle cx="50" cy="48" r="4" />
        <circle cx="68" cy="58" r="3.5" />
        <circle cx="72" cy="42" r="3" />
        <circle cx="58" cy="40" r="2.4" />
        <circle cx="46" cy="60" r="2.6" />
        {pattern === "dots" ? (
          <>
            <circle cx="58" cy="62" r="2.2" />
            <circle cx="44" cy="56" r="2" />
            <circle cx="76" cy="52" r="1.8" />
          </>
        ) : null}
      </g>
    );
  }
  if (pattern === "stripes") {
    return (
      <g stroke={finColor} strokeWidth="2.6" fill="none" opacity={0.8}>
        <path d="M38 36 Q62 44 86 36" />
        <path d="M40 48 Q62 56 84 48" />
        <path d="M40 60 Q62 68 84 60" />
        <path d="M42 70 Q62 76 80 70" />
      </g>
    );
  }
  if (pattern === "scales") {
    const rows = [
      [44, 40],
      [54, 36],
      [64, 40],
      [74, 38],
      [48, 50],
      [58, 48],
      [68, 52],
      [52, 60],
      [62, 62],
      [72, 58],
    ];
    return (
      <g stroke={finColor} strokeWidth="1.15" fill="none" opacity={0.5}>
        {rows.map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} q5 5 0 10`} />
        ))}
      </g>
    );
  }
  if (pattern === "glow") {
    return (
      <g className="tide-membrane" fill={finColor} opacity={0.25}>
        <ellipse cx="58" cy="50" rx="22" ry="14" />
      </g>
    );
  }
  return null;
}

export function TideCreatureGeo({
  appearance,
  size = 72,
  label,
  score,
  flip = false,
}: Props) {
  const s = size * (appearance.size || 1);
  const pattern = appearance.pattern;
  const glow = pattern === "glow" || appearance.sparkle;
  const glowColor = appearance.glow_color || appearance.fin_color;
  const tailLen = (appearance.tail_length ?? "medium") as Len;
  const bodyShape = (appearance.body_shape ?? "round") as keyof typeof BODY_RX;
  const finSize = (appearance.fin_size ?? "medium") as keyof typeof FIN_RX;
  const eyeSize = (appearance.eye_size ?? "medium") as keyof typeof EYE_R;
  const tailShape = appearance.tail_shape ?? "triangle";
  const crest = appearance.crest ?? "none";
  const dorsal = appearance.dorsal ?? "none";
  const belly = appearance.belly ?? "plain";
  const skin = appearance.skin ?? "solid";
  const species = appearance.species || "tidekit";

  const aspect =
    typeof appearance.aspect === "number" ? appearance.aspect : bodyShape === "slim" ? 1.3 : bodyShape === "plump" ? 0.88 : 1;
  const girth =
    typeof appearance.girth === "number" ? appearance.girth : bodyShape === "slim" ? 0.72 : bodyShape === "plump" ? 1.3 : 1;
  const finSpan =
    typeof appearance.fin_span === "number"
      ? appearance.fin_span
      : finSize === "small"
        ? 0.72
        : finSize === "large"
          ? 1.48
          : 1.05;
  const tailSpan =
    typeof appearance.tail_span === "number"
      ? appearance.tail_span
      : tailLen === "short"
        ? 0.7
        : tailLen === "long"
          ? 1.7
          : 1.05;
  const bodyRx = (BODY_RX[bodyShape] ?? BODY_RX.round) * aspect;
  const bodyRy = (BODY_RY[bodyShape] ?? BODY_RY.round) * girth;
  const finRx = (FIN_RX[finSize] ?? FIN_RX.medium) * finSpan;
  const finRy = (FIN_RY[finSize] ?? FIN_RY.medium) * Math.sqrt(finSpan);
  const eyeR = EYE_R[eyeSize] ?? EYE_R.medium;
  const bodyOpacity = skin === "soft" ? 0.72 : skin === "shiny" ? 0.98 : 1;
  const morphTailLen =
    tailSpan >= 1.45 ? "long" : tailSpan <= 0.85 ? "short" : tailLen;
  const wide =
    species === "sparkray" ||
    species === "bubbler" ||
    morphTailLen === "long" ||
    tailShape === "ribbon" ||
    aspect > 1.15;
  // Long morph tails extend past a fixed 150/196 box — widen with span.
  const viewW = Math.max(wide ? 196 : 150, Math.ceil(110 + 40 * tailSpan + (aspect > 1 ? 20 : 0)));
  const viewH =
    species === "bubbler" || species === "lantern" || girth > 1.2 ? 126 : 114;
  const uid = `${appearance.name}-${appearance.body_color}-${species}-${tailShape}`.replace(
    /[^a-zA-Z0-9-]/g,
    "",
  );
  const shineId = `shine-${uid}`;
  const wagClass =
    species === "bubbler" || species === "shellfin"
      ? "tide-tail-wag-slow"
      : species === "tidekit" || appearance.motion === "dash"
        ? "tide-tail-wag-fast"
        : "";

  return (
    <div
      className="relative inline-flex flex-col items-center"
      style={{ width: s * (wide ? 1.8 : 1.5) }}
    >
      <svg
        width={s * (wide ? 1.75 : 1.45)}
        height={s * (viewH / 100)}
        viewBox={`0 0 ${viewW} ${viewH}`}
        className={flip ? "-scale-x-100" : undefined}
        aria-hidden
      >
        <defs>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={glowColor} stopOpacity="0.85" />
            <stop offset="100%" stopColor={glowColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={shineId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {glow ? (
          <ellipse
            cx="62"
            cy="52"
            rx={species === "sparkray" ? 72 : 58 + (wide ? 12 : 0)}
            ry={species === "bubbler" ? 50 : 42}
            fill={`url(#glow-${uid})`}
            className={appearance.sparkle ? "tide-glow-pulse" : undefined}
          />
        ) : null}

        <SpeciesBody
          species={species}
          bodyColor={appearance.body_color}
          finColor={appearance.fin_color}
          glowColor={glowColor}
          bodyRx={bodyRx}
          bodyRy={bodyRy}
          opacity={bodyOpacity}
          shineId={shineId}
          skin={skin}
          tailShape={tailShape}
          tailLen={morphTailLen as Len}
          finRx={finRx}
          finRy={finRy}
          dorsal={dorsal}
          eyeR={eyeR}
          crest={crest}
          pattern={pattern}
          belly={belly}
          wagClass={wagClass}
        />

        {/* Flank accessories — never crown spikes */}
        {appearance.accessory === "shell" && species !== "shellfin" ? (
          <path d="M86 56 Q98 48 108 60 Q96 66 86 56" fill="#e8d5b5" stroke="#c4a484" />
        ) : null}
        {appearance.accessory === "pearl" ? (
          <circle cx="90" cy="58" r="5" fill="#f8fafc" stroke="#e2e8f0" />
        ) : null}
        {appearance.accessory === "coral" ? (
          <g stroke="#f97316" strokeWidth="2.2" fill="none" strokeLinecap="round">
            <path d="M92 62 h10" />
            <path d="M100 62 l4 -5" />
            <path d="M100 62 l4 5" />
          </g>
        ) : null}

        {appearance.sparkle ? (
          <g className="tide-sparkle">
            <circle cx="18" cy="38" r="2.2" fill={glowColor} />
            <circle cx="96" cy="28" r="1.8" fill="#fff" />
            <circle cx="100" cy="62" r="2" fill={glowColor} />
            <circle cx="55" cy="16" r="1.5" fill="#fff" />
          </g>
        ) : null}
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
