"use client";

import { StoryBook } from "@/components/StoryBook";
import type { Lesson, PracticeSlots, StoryPage } from "@/lib/types";

type Props = {
  lesson: Lesson;
  slots: PracticeSlots;
  pages: StoryPage[];
  revisionsLeft: number;
  busy?: boolean;
  onSlotsChange: (next: PracticeSlots) => void;
  onGenerate: () => void;
  onSave: () => void;
};

const SLOT_KEYS = ["who", "where", "doing", "detail"] as const;

export function LessonGenerate({
  lesson,
  slots,
  pages,
  revisionsLeft,
  busy,
  onSlotsChange,
  onGenerate,
  onSave,
}: Props) {
  const labels = lesson.stages.practice.slot_labels;
  const hasPages = pages.length > 0;

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-display text-3xl text-ink sm:text-4xl">生成你的故事</h2>
        <p className="mt-2 text-base text-ink/75">
          用刚才写清楚的线索，让 AI 帮你写成故事页。不满意可以改线索再生成。
        </p>
      </div>

      {!hasPages ? (
        <button
          type="button"
          disabled={busy}
          onClick={onGenerate}
          className="rounded-xl bg-sea px-6 py-3 text-base font-medium text-paper disabled:opacity-50"
        >
          {busy ? "生成中…" : "生成故事"}
        </button>
      ) : (
        <>
          <StoryBook pages={pages} title={`${lesson.title} · 作品预览`} />

          <div className="space-y-3 rounded-2xl bg-sand/40 p-4">
            <p className="text-sm font-medium text-ink/80">
              改一改线索（还可重生成 {revisionsLeft} 次）
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {SLOT_KEYS.map((key) => (
                <label key={key} className="block space-y-1">
                  <span className="text-xs font-medium text-sea-deep">
                    {labels[key] ?? key}
                  </span>
                  <input
                    value={slots[key]}
                    onChange={(e) =>
                      onSlotsChange({ ...slots, [key]: e.target.value })
                    }
                    className="w-full rounded-lg border border-sea/20 bg-paper px-3 py-2 text-sm outline-none focus:border-sea"
                  />
                </label>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                disabled={busy || revisionsLeft <= 0}
                onClick={onGenerate}
                className="rounded-xl border border-sea/30 px-4 py-2.5 text-sm font-medium text-sea-deep disabled:opacity-40"
              >
                {busy ? "生成中…" : "改一改，再生成"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onSave}
                className="rounded-xl bg-leaf px-5 py-2.5 text-sm font-medium text-paper disabled:opacity-50"
              >
                {busy ? "保存中…" : "保存作品，去小结"}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
