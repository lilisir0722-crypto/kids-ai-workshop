"use client";

import {
  CreatureCompare,
  DEMO_CREATURE_COMPARISON,
} from "@/components/CreatureCompare";
import { TideCreature } from "@/components/TideCreature";

type Props = {
  compact?: boolean;
};

export function OutcomePreview({ compact = false }: Props) {
  if (compact) {
    return (
      <div className="overflow-hidden rounded-3xl border border-sea/25 bg-paper/90 shadow-[0_16px_40px_-20px_rgba(15,76,86,0.45)] backdrop-blur-sm">
        <div className="flex items-center gap-4 border-b border-sand-deep/30 px-4 py-3">
          <div className="rounded-xl bg-sea/90 p-2">
            <TideCreature appearance={DEMO_CREATURE_COMPARISON.specific} size={48} />
          </div>
          <div>
            <p className="font-display text-base text-sea-deep">体验课做完长这样</p>
            <p className="text-xs text-ink/60">具体指令 → 你的生物游进潮汐池</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 p-3 text-xs">
          <div className="rounded-xl bg-sand/70 p-2.5">
            <p className="font-medium text-ink/45">模糊</p>
            <p className="mt-1 text-ink/70">「做一条鱼」→ 灰色普通鱼</p>
          </div>
          <div className="rounded-xl bg-foam/70 p-2.5 ring-1 ring-sea/20">
            <p className="font-medium text-sea-deep">具体</p>
            <p className="mt-1 text-ink/80">写清颜色和外形 → 认出是你的</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <CreatureCompare
      comparison={DEMO_CREATURE_COMPARISON.comparison}
      specificAppearance={DEMO_CREATURE_COMPARISON.specific}
    />
  );
}
