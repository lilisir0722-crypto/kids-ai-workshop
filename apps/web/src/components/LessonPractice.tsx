"use client";

import type { Lesson, PracticeSlots } from "@/lib/types";

type Props = {
  lesson: Lesson;
  values: PracticeSlots;
  busy?: boolean;
  onChange: (next: PracticeSlots) => void;
  onContinue: () => void;
};

const SLOT_KEYS = ["who", "where", "doing", "detail"] as const;

export function LessonPractice({
  lesson,
  values,
  busy,
  onChange,
  onContinue,
}: Props) {
  const practice = lesson.stages.practice;
  const ready = SLOT_KEYS.every((k) => values[k].trim().length > 0);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-display text-3xl text-ink sm:text-4xl">动手写清楚</h2>
        <p className="mt-2 text-base text-ink/75">{practice.prompt_hint}</p>
      </div>

      <div className="space-y-4">
        {SLOT_KEYS.map((key) => (
          <label key={key} className="block space-y-1.5">
            <span className="text-sm font-medium text-sea-deep">
              {practice.slot_labels[key] ?? key}
            </span>
            <input
              value={values[key]}
              onChange={(e) => onChange({ ...values, [key]: e.target.value })}
              className="w-full rounded-xl border border-sea/20 bg-paper px-4 py-3 text-base text-ink outline-none focus:border-sea focus:ring-2 focus:ring-foam"
              placeholder={practice.starter[key]}
            />
          </label>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onChange({ ...practice.starter })}
          className="rounded-xl border border-ink/20 px-4 py-3 text-sm font-medium text-ink/80"
        >
          用示例填好
        </button>
        <button
          type="button"
          disabled={busy || !ready}
          onClick={onContinue}
          className="rounded-xl bg-leaf px-6 py-3 text-base font-medium text-paper transition hover:bg-leaf-bright disabled:opacity-50"
        >
          {busy ? "保存中…" : "去生成故事"}
        </button>
      </div>
    </section>
  );
}
