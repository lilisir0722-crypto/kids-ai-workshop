"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { TideCreature } from "@/components/TideCreature";
import type { PondCreature } from "@/lib/types";

type Props = {
  creatures: PondCreature[];
  highlightId?: string | null;
  myChildId?: number | null;
  heightClass?: string;
  onSelect?: (c: PondCreature) => void;
};

function swimAnim(species: string | undefined, motion: string) {
  if (species === "sparkray") return "tide-swim-glide";
  if (species === "bubbler") return "tide-swim-bob";
  if (species === "shellfin") return "tide-swim-crawl";
  if (species === "lantern") return "tide-swim-lurk";
  if (motion === "circle") return "tide-swim-circle";
  if (motion === "zigzag") return "tide-swim-zigzag";
  if (motion === "dash") return "tide-swim-dash";
  return "tide-swim-drift";
}

function laneStyle(
  index: number,
  motion: string,
  speed: number,
  species?: string,
) {
  const top = 12 + ((index * 17) % 68);
  const speciesBoost =
    species === "bubbler" ? 0.85 : species === "shellfin" ? 0.75 : species === "lantern" ? 0.7 : 1;
  const duration = Math.max(8, (22 / Math.max(0.5, speed)) / speciesBoost);
  const delay = -((index * 2.3) % duration);
  return {
    top: `${top}%`,
    animationName: swimAnim(species, motion),
    animationDuration: `${duration}s`,
    animationDelay: `${delay}s`,
    animationTimingFunction: species === "bubbler" ? "ease-in-out" : "linear",
    animationIterationCount: "infinite",
    zIndex: 10 + (index % 5),
  } as CSSProperties;
}

export function TidePool({
  creatures,
  highlightId,
  myChildId = null,
  heightClass = "h-[360px] sm:h-[420px]",
  onSelect,
}: Props) {
  const [selected, setSelected] = useState<PondCreature | null>(null);
  const list = useMemo(() => creatures.slice(0, 36), [creatures]);

  // Deep-link opens the info card only — no persistent ring on the swimmer.
  useEffect(() => {
    if (!highlightId) return;
    const found = list.find((c) => c.id === highlightId);
    if (found) setSelected(found);
  }, [highlightId, list]);

  function pick(c: PondCreature) {
    setSelected(c);
    onSelect?.(c);
  }

  function isMine(c: PondCreature) {
    return myChildId != null && c.child_id === myChildId;
  }

  const reasons = selected?.clarity_reasons?.filter(Boolean) ?? [];

  return (
    <div className="space-y-3">
      <div
        className={`tide-pool relative overflow-hidden rounded-3xl border border-sea/30 ${heightClass}`}
      >
        <div className="pointer-events-none absolute inset-0 opacity-40">
          <div className="tide-caustic absolute inset-0" />
        </div>
        <div className="tide-pool-motes" aria-hidden />
        {list.map((c, i) => {
          const mine = isMine(c);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => pick(c)}
              className="tide-swimmer absolute left-0 border-0 bg-transparent p-0"
              style={laneStyle(
                i,
                c.appearance.motion,
                c.appearance.speed,
                c.appearance.species,
              )}
              title={`${c.name} · ${c.owner_name}${mine ? "（我的）" : ""}`}
            >
              <TideCreature
                appearance={c.appearance}
                size={52}
                label={mine ? `我的${c.name}` : `${c.owner_name}的${c.name}`}
                score={c.clarity_score}
                flip={i % 2 === 1}
              />
            </button>
          );
        })}
        {list.length === 0 ? (
          <p className="absolute inset-0 flex items-center justify-center text-paper/80">
            潮汐池还空着——放进第一只生物吧
          </p>
        ) : null}
      </div>

      {selected ? (
        <div className="rounded-2xl border border-sea/20 bg-paper/90 px-4 py-4 text-sm text-ink">
          <p className="font-display text-lg text-sea-deep">
            {selected.name}
            <span className="ml-2 text-sm font-body text-ink/55">
              {isMine(selected) ? "你放进来的" : `${selected.owner_name} 放进来的`}
            </span>
          </p>

          <div className="mt-3 space-y-3">
            <div>
              <p className="text-xs font-medium text-ink/45">当时写的指令</p>
              <p className="mt-1 whitespace-pre-line rounded-xl bg-sand/35 px-3 py-2 text-base leading-relaxed text-ink/90">
                {selected.prompt_text || "（没有留下指令）"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-ink/45">
                说清楚分 {selected.clarity_score}
              </p>
              {reasons.length > 0 ? (
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-ink/80">
                  {reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-ink/65">分越高，外形写得越具体。</p>
              )}
            </div>

          </div>
        </div>
      ) : (
        <p className="text-center text-xs text-ink/50">点一点，看看是谁放进来的</p>
      )}
    </div>
  );
}
