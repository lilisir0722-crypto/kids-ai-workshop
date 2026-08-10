"use client";

import { useState } from "react";
import { TeachStory } from "@/components/TeachStory";
import type { Lesson } from "@/lib/types";

type Props = {
  lesson: Lesson;
  busy?: boolean;
  voiceOn?: boolean;
  onContinue: () => void;
};

export function LessonTeach({ busy, voiceOn = true, onContinue }: Props) {
  const [ready, setReady] = useState(false);

  return (
    <section className="space-y-6">
      <TeachStory voiceOn={voiceOn} onFinished={() => setReady(true)} />

      <button
        type="button"
        disabled={busy || !ready}
        onClick={onContinue}
        className="w-full rounded-xl bg-leaf px-6 py-3.5 text-base font-medium text-paper transition hover:bg-leaf-bright disabled:opacity-40 sm:w-auto"
      >
        {busy ? "保存中…" : ready ? "学会了，去写指令" : "看完小动画…"}
      </button>
    </section>
  );
}
