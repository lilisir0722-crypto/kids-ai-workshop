"use client";

import { TideCreature } from "@/components/TideCreature";
import type { CreatureAppearance, Lesson, PracticeSlots } from "@/lib/types";
import {
  EXAMPLE_CREATURE_PROMPT,
  VISUAL_CHIP_GROUPS,
  descriptionToSlots,
  slotsToDescription,
  toggleChipInGroup,
  toggleChipInText,
} from "@/lib/promptChips";

type Props = {
  lesson: Lesson;
  values: PracticeSlots;
  busy?: boolean;
  appearance: CreatureAppearance | null;
  clarityScore: number;
  clarityReasons?: string[];
  promptText: string;
  onChange: (next: PracticeSlots) => void;
  onGenerate: () => void;
  onEdit: () => void;
  onRelease: () => void;
};

export function LessonPractice({
  lesson,
  values,
  busy,
  appearance,
  clarityScore,
  clarityReasons = [],
  promptText,
  onChange,
  onGenerate,
  onEdit,
  onRelease,
}: Props) {
  const practice = lesson.stages.practice;
  const text = slotsToDescription(values);
  const showing = Boolean(appearance);

  function setText(next: string) {
    onChange(descriptionToSlots(next));
  }

  if (showing && appearance) {
    return (
      <section className="space-y-6 sm:space-y-8">
        <h2 className="font-display text-[1.75rem] leading-tight text-ink sm:text-4xl">
          你的生物来了
        </h2>

        <div className="flex flex-col items-center rounded-3xl bg-gradient-to-b from-sea/20 to-foam/30 px-4 py-8 sm:px-6 sm:py-10">
          <p className="text-sm text-amber-800/80">说清楚分 {clarityScore}</p>
          <div className="mt-4">
            <TideCreature appearance={appearance} size={120} />
          </div>
          {promptText ? (
            <p className="mt-5 max-w-md text-center text-sm leading-relaxed text-ink/55">
              {promptText}
            </p>
          ) : null}
          {clarityReasons.length > 0 ? (
            <ul className="mt-4 max-w-md list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink/70">
              {clarityReasons.slice(0, 4).map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <button
            type="button"
            disabled={busy}
            onClick={onRelease}
            className="min-h-12 w-full rounded-2xl bg-leaf px-6 py-3.5 text-base font-medium text-paper transition active:scale-[0.98] hover:bg-leaf-bright disabled:opacity-50 sm:w-auto"
          >
            {busy ? "放入中…" : "放入潮汐池 →"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onEdit}
            className="min-h-11 text-center text-sm text-ink/45 underline-offset-2 hover:text-ink/70 hover:underline disabled:opacity-40 sm:text-left"
          >
            改描述再生成
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5 sm:space-y-8">
      <h2 className="font-display text-[1.75rem] leading-tight text-ink sm:text-4xl">
        写出你的生物
      </h2>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="例如：橙色，细长，超长尾巴…"
        className="w-full resize-none rounded-2xl border-0 bg-sand/50 px-4 py-3.5 text-base leading-relaxed text-ink outline-none ring-1 ring-ink/10 placeholder:text-ink/35 focus:ring-2 focus:ring-sea/40 sm:px-5 sm:py-4 sm:text-lg"
        aria-label="你的描述"
      />

      <div className="space-y-4">
        {VISUAL_CHIP_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-2 text-xs font-medium tracking-wide text-ink/45">
              {group.label}
              {group.exclusive === false ? (
                <span className="font-normal text-ink/35"> · 可多选</span>
              ) : null}
            </p>
            <div className="flex flex-wrap gap-2">
              {group.chips.map((chip) => {
                const on = text.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() =>
                      setText(
                        group.exclusive === false
                          ? toggleChipInText(text, chip)
                          : toggleChipInGroup(text, chip, group.chips),
                      )
                    }
                    className={`min-h-11 rounded-full px-4 py-2 text-[0.9375rem] transition active:scale-[0.97] ${
                      on
                        ? "bg-sea text-paper"
                        : "bg-paper/90 text-ink/75 ring-1 ring-ink/10 active:bg-sand/60"
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 sm:pt-2">
        <button
          type="button"
          disabled={busy}
          onClick={onGenerate}
          className="min-h-12 w-full rounded-2xl bg-leaf px-6 py-3.5 text-base font-medium text-paper transition active:scale-[0.98] hover:bg-leaf-bright disabled:opacity-50 sm:w-auto"
        >
          {busy ? "生成中…" : "生成生物 →"}
        </button>
        <button
          type="button"
          onClick={() =>
            setText(practice.starter?.detail || EXAMPLE_CREATURE_PROMPT)
          }
          className="min-h-11 text-center text-sm text-ink/45 underline-offset-2 hover:text-ink/70 hover:underline sm:text-left"
        >
          用示例
        </button>
      </div>
    </section>
  );
}
