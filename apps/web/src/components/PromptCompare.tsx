"use client";

export type Comparison = {
  vague_prompt: string;
  vague_output: string;
  specific_prompt: string;
  specific_output: string;
};

type Props = {
  comparison: Comparison;
  compact?: boolean;
};

export function PromptCompare({ comparison, compact = false }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-2">
        <h3 className="font-display text-xl text-ink sm:text-2xl">AI 听懂了吗？</h3>
        <span className="text-xs font-medium text-sea-deep/70">同一 AI · 两种指令</span>
      </div>
      <div className={`grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
        <CompareCard
          tone="bad"
          label="模糊指令"
          prompt={comparison.vague_prompt}
          output={comparison.vague_output}
        />
        <CompareCard
          tone="good"
          label="你的具体指令"
          prompt={comparison.specific_prompt}
          output={comparison.specific_output}
        />
      </div>
    </div>
  );
}

function CompareCard({
  tone,
  label,
  prompt,
  output,
}: {
  tone: "bad" | "good";
  label: string;
  prompt: string;
  output: string;
}) {
  const bad = tone === "bad";
  return (
    <div
      className={
        bad
          ? "rounded-2xl border border-ink/10 bg-sand/60 p-4"
          : "rounded-2xl border border-sea/25 bg-foam/40 p-4 ring-2 ring-sea/15"
      }
    >
      <p
        className={`text-xs font-semibold tracking-wide ${
          bad ? "text-ink/50" : "text-sea-deep"
        }`}
      >
        {label}
      </p>
      <p className="mt-2 font-display text-base text-ink">「{prompt}」</p>
      <p className="mt-3 text-xs font-medium text-ink/45">AI 写出：</p>
      <p
        className={`mt-1 whitespace-pre-line text-sm leading-relaxed ${
          bad ? "text-ink/55" : "text-ink/85"
        }`}
      >
        {output}
      </p>
    </div>
  );
}

/** Static demo used on teach / landing before the child writes their own clues. */
export const DEMO_COMPARISON: Comparison = {
  vague_prompt: "做个故事",
  vague_output:
    "很久很久以前，有一个人在某个地方做了一件事。\n然后……就这样。\n（AI 只好瞎猜。）",
  specific_prompt: "小狐阿亮在灵感岛灯塔边给朋友送星光卡片，卡片会轻轻发光",
  specific_output:
    "AI 听懂了：主角是小狐阿亮，在灯塔边送会发光的卡片——于是写出一本可翻页的故事书。",
};
