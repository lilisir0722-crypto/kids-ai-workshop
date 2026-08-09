"use client";

import type { Lesson } from "@/lib/types";

type Props = {
  lesson: Lesson;
  value: string;
  busy?: boolean;
  onChange: (v: string) => void;
  onContinue: () => void;
};

export function LessonReflect({
  lesson,
  value,
  busy,
  onChange,
  onContinue,
}: Props) {
  const reflect = lesson.stages.reflect;

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-display text-3xl text-ink sm:text-4xl">说给家长听</h2>
        <p className="mt-2 text-base text-ink/75">{reflect.prompt}</p>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder={reflect.placeholder}
        className="w-full rounded-2xl border border-sea/20 bg-paper px-4 py-3 text-base text-ink outline-none focus:border-sea focus:ring-2 focus:ring-foam"
      />

      <button
        type="button"
        disabled={busy || !value.trim()}
        onClick={onContinue}
        className="rounded-xl bg-leaf px-6 py-3 text-base font-medium text-paper transition hover:bg-leaf-bright disabled:opacity-50"
      >
        {busy ? "提交中…" : "完成，去看作品"}
      </button>
    </section>
  );
}
