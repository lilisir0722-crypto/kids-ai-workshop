"use client";

import type { Lesson } from "@/lib/types";

type Props = {
  lesson: Lesson;
  busy?: boolean;
  onContinue: () => void;
};

export function LessonTeach({ lesson, busy, onContinue }: Props) {
  const teach = lesson.stages.teach;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium text-sea">约 {teach.minutes} 分钟</p>
        <h2 className="font-display mt-2 text-3xl text-ink sm:text-4xl">
          {teach.headline}
        </h2>
        <p className="mt-2 text-base text-ink/75">
          本课要点：{lesson.knowledge_point}
        </p>
      </div>

      <ul className="space-y-3">
        {teach.bullets.map((b) => (
          <li
            key={b}
            className="flex gap-3 text-base leading-relaxed text-ink/90"
          >
            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-leaf" />
            <span>{b}</span>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-sand/50 px-4 py-4">
          <p className="text-xs font-medium uppercase tracking-wide text-ink/50">
            说得太模糊
          </p>
          <p className="mt-2 text-base text-ink/80">「{teach.example_bad}」</p>
        </div>
        <div className="rounded-2xl bg-foam/50 px-4 py-4">
          <p className="text-xs font-medium uppercase tracking-wide text-sea-deep/70">
            说得更清楚
          </p>
          <p className="mt-2 text-base text-ink/90">「{teach.example_good}」</p>
        </div>
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={onContinue}
        className="rounded-xl bg-leaf px-6 py-3 text-base font-medium text-paper transition hover:bg-leaf-bright disabled:opacity-50"
      >
        {busy ? "保存中…" : "学会了，开始练习"}
      </button>
    </section>
  );
}
