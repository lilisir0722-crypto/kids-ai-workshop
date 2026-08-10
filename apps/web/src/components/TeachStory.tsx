"use client";

import { useEffect, useRef, useState } from "react";
import { TideCreature } from "@/components/TideCreature";
import { getVoiceEnabled, speakLessonLine, stopSpeaking } from "@/lib/speech";
import type { CreatureAppearance } from "@/lib/types";

type Slide = {
  id: string;
  kind: "prompt" | "creature";
  prompt?: string;
  narration: string;
  appearance?: CreatureAppearance;
  pauseMs?: number;
  silentMs: number;
};

/** Calm demo fish — fewer ornaments so kids read the silhouette. */
const PLAIN: CreatureAppearance = {
  species: "tidekit",
  body_color: "#9aa3a7",
  fin_color: "#c5cbce",
  glow_color: "#c5cbce",
  pattern: "scales",
  accessory: "none",
  motion: "drift",
  size: 1,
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
};

const CLEAR: CreatureAppearance = {
  ...PLAIN,
  body_color: "#e07a3a",
  fin_color: "#f0c14a",
  glow_color: "#fde047",
  pattern: "glow",
  sparkle: true,
  body_shape: "slim",
  tail_length: "long",
  tail_shape: "ribbon",
  aspect: 1.35,
  girth: 0.75,
  tail_span: 1.7,
  name: "小狐浪花",
};

const TWEAK: CreatureAppearance = {
  ...CLEAR,
  fin_color: "#2563eb",
  glow_color: "#60a5fa",
};

const SLIDES: Slide[] = [
  {
    id: "what-prompt",
    kind: "prompt",
    narration:
      "先认识一个词：你写给诶艾的那句话，就叫指令，英文叫 prompt。诶艾只会按你的指令来画，不会读心。",
    silentMs: 6500,
    pauseMs: 400,
  },
  {
    id: "vague",
    kind: "creature",
    prompt: "做一条鱼",
    narration: "如果你只说：做一条鱼。指令太糊，诶艾只好瞎猜一条普通灰鱼。",
    appearance: PLAIN,
    silentMs: 5500,
    pauseMs: 400,
  },
  {
    id: "specific",
    kind: "creature",
    prompt: "橙色 · 细长 · 长尾巴",
    narration:
      "如果指令写清楚颜色、身子和尾巴，诶艾才能游出你想要的样子。",
    appearance: CLEAR,
    silentMs: 5500,
    pauseMs: 400,
  },
  {
    id: "tweak",
    kind: "creature",
    prompt: "蓝色的尾巴",
    narration: "再改一个细节，比如蓝色的尾巴。它真的跟着变——说明诶艾用上了你的词。",
    appearance: TWEAK,
    silentMs: 5500,
    pauseMs: 500,
  },
];

type Props = {
  voiceOn?: boolean;
  onFinished?: () => void;
};

export function TeachStory({ voiceOn = true, onFinished }: Props) {
  const [index, setIndex] = useState(0);
  const finishedRef = useRef(false);
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;
  const slide = SLIDES[index];

  useEffect(() => {
    let cancelled = false;

    async function play() {
      const enabled = voiceOn && getVoiceEnabled();
      if (enabled) {
        await speakLessonLine(slide.narration, true);
        if (cancelled) return;
        await wait(slide.pauseMs ?? 300);
      } else {
        await wait(slide.silentMs);
      }
      if (cancelled) return;

      if (index < SLIDES.length - 1) {
        setIndex((i) => i + 1);
        return;
      }
      if (!finishedRef.current) {
        finishedRef.current = true;
        onFinishedRef.current?.();
      }
    }

    void play();
    return () => {
      cancelled = true;
      stopSpeaking();
    };
  }, [index, slide, voiceOn]);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-sea/20 via-foam/25 to-sand/30">
      <div className="flex min-h-[380px] flex-col items-center justify-center px-6 py-12 sm:min-h-[420px]">
        {slide.kind === "prompt" ? (
          <div key={slide.id} className="teach-slide-in text-center">
            <p className="font-display text-5xl tracking-wide text-sea-deep sm:text-6xl">
              prompt
            </p>
            <p className="mt-4 text-lg text-ink/65">指令 · 你写给 AI 的那句话</p>
          </div>
        ) : (
          <div
            key={slide.id}
            className="teach-slide-in flex w-full max-w-sm flex-col items-center gap-8"
          >
            <div className="flex h-40 items-center justify-center sm:h-44">
              {slide.appearance ? (
                <TideCreature appearance={slide.appearance} size={128} />
              ) : null}
            </div>
            {slide.prompt ? (
              <p className="text-center text-base text-ink/55">{slide.prompt}</p>
            ) : null}
          </div>
        )}
      </div>

      <div className="absolute bottom-5 left-0 right-0 flex justify-center gap-2">
        {SLIDES.map((s, i) => (
          <span
            key={s.id}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === index ? "w-6 bg-leaf" : "w-1.5 bg-ink/20"
            }`}
            aria-hidden
          />
        ))}
      </div>
    </div>
  );
}

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}
