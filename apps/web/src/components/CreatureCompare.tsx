"use client";

import { TideCreature } from "@/components/TideCreature";
import type { CreatureAppearance, CreatureComparison } from "@/lib/types";

type Props = {
  comparison: CreatureComparison;
  specificAppearance: CreatureAppearance;
};

export function CreatureCompare({ comparison, specificAppearance }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-2">
        <h3 className="font-display text-xl text-ink sm:text-2xl">AI 听懂了吗？</h3>
        <span className="text-xs font-medium text-sea-deep/70">同一 AI · 两种指令</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-ink/10 bg-sand/60 p-4">
          <p className="text-xs font-semibold tracking-wide text-ink/50">模糊指令</p>
          <p className="mt-2 font-display text-base text-ink">「{comparison.vague_prompt}」</p>
          <div className="mt-4 flex justify-center rounded-xl bg-sea/15 py-4">
            <TideCreature appearance={comparison.vague_appearance} size={70} />
          </div>
          <p className="mt-3 whitespace-pre-line text-sm text-ink/55">
            {comparison.vague_output}
          </p>
        </div>
        <div className="rounded-2xl border border-sea/25 bg-foam/40 p-4 ring-2 ring-sea/15">
          <p className="text-xs font-semibold tracking-wide text-sea-deep">你的具体指令</p>
          <p className="mt-2 font-display text-base text-ink">
            「{comparison.specific_prompt}」
          </p>
          <div className="mt-4 flex justify-center rounded-xl bg-sea/20 py-4">
            <TideCreature appearance={specificAppearance} size={70} />
          </div>
          <p className="mt-3 whitespace-pre-line text-sm text-ink/85">
            {comparison.specific_output}
          </p>
        </div>
      </div>
    </div>
  );
}

export const DEMO_CREATURE_COMPARISON: {
  comparison: CreatureComparison;
  specific: CreatureAppearance;
} = {
  comparison: {
    vague_prompt: "做一条鱼",
    vague_output: "一条灰色的普通小鱼，看不出是谁做的。\n（指令太模糊，AI 只好瞎猜。）",
    vague_appearance: {
      species: "tidekit",
      body_color: "#9aa3a7",
      fin_color: "#c5cbce",
      glow_color: "#c5cbce",
      pattern: "scales",
      accessory: "none",
      motion: "drift",
      size: 0.9,
      speed: 0.6,
      sparkle: false,
      tail_length: "medium",
      body_shape: "round",
      fin_size: "medium",
      tail_shape: "triangle",
      crest: "none",
      eye_size: "medium",
      dorsal: "none",
      belly: "plain",
      skin: "solid",
      aspect: 1,
      girth: 1,
      tail_span: 1,
      fin_span: 1,
      name: "普通小鱼",
      visual_cues: [],
    },
    specific_prompt: "叫小狐浪花，橙色身体，特别细长，超长的飘带尾巴，尾巴尖会闪一下",
    specific_output: "AI 听懂了外形描述——游出来的才是你的。",
  },
  specific: {
    species: "sparkray",
    body_color: "#e07a3a",
    fin_color: "#f0c14a",
    glow_color: "#fde047",
    pattern: "glow",
    accessory: "none",
    motion: "drift",
    size: 1.05,
    speed: 1.1,
    sparkle: true,
    tail_length: "long",
    body_shape: "round",
    fin_size: "large",
    tail_shape: "ribbon",
    crest: "none",
    eye_size: "big",
    dorsal: "none",
    belly: "freckles",
    skin: "shiny",
    aspect: 1.05,
    girth: 1.0,
    tail_span: 1.75,
    fin_span: 1.45,
    name: "小狐浪花",
    visual_cues: ["会发光", "long-tail", "ribbon"],
  },
};
