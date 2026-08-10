"use client";

import { useState } from "react";
import { CoverArt } from "@/components/CoverArt";
import type { StoryPage } from "@/lib/types";

type Props = {
  pages: StoryPage[];
  title?: string;
};

const MOOD_STYLE: Record<string, { bg: string; accent: string }> = {
  cover: {
    bg: "from-[#1f6f7a] to-[#0f4c56]",
    accent: "text-amber-200",
  },
  start: {
    bg: "from-[#3a6b4a] to-[#1f6f7a]",
    accent: "text-[#b8e0e8]",
  },
  wonder: {
    bg: "from-[#c47b2b] to-[#8b5a2b]",
    accent: "text-[#f7f0e4]",
  },
  end: {
    bg: "from-[#0f4c56] to-[#1a2e28]",
    accent: "text-[#e8d5b5]",
  },
};

function pageMood(page: StoryPage, index: number): string {
  if (page.mood && MOOD_STYLE[page.mood]) return page.mood;
  const order = ["cover", "start", "wonder", "end"];
  return order[Math.min(index, order.length - 1)];
}

export function StoryBook({ pages, title }: Props) {
  const [index, setIndex] = useState(0);
  if (!pages.length) {
    return (
      <p className="rounded-2xl bg-sand/40 px-4 py-6 text-center text-ink/70">
        还没有故事页
      </p>
    );
  }

  const page = pages[Math.min(index, pages.length - 1)];
  const mood = pageMood(page, index);
  const style = MOOD_STYLE[mood] ?? MOOD_STYLE.start;
  const isCover = mood === "cover" || index === 0;

  return (
    <div className="overflow-hidden rounded-3xl border border-sea/20 bg-paper shadow-[0_20px_50px_-24px_rgba(15,76,86,0.55)]">
      {title ? (
        <p className="border-b border-sand-deep/40 px-5 py-3 font-display text-lg text-sea-deep">
          {title}
        </p>
      ) : null}

      <div
        className={`relative min-h-[320px] bg-gradient-to-br ${style.bg} px-6 py-8 text-paper sm:min-h-[380px] sm:px-10`}
      >
        {isCover ? (
          <div className="mb-6 flex justify-center sm:mb-8">
            <CoverArt art={page.art} size="lg" />
          </div>
        ) : (
          <div className="pointer-events-none absolute right-4 top-4 opacity-90">
            <CoverArt art={page.art} size="sm" />
          </div>
        )}

        <p className={`text-xs font-semibold tracking-[0.2em] ${style.accent}`}>
          第 {index + 1} / {pages.length} 页 · {page.title}
        </p>
        <div className={`relative mt-5 space-y-4 ${isCover ? "text-center" : "pr-0 sm:pr-24"}`}>
          {page.body.split("\n").map((line, lineIndex) => (
            <p
              key={`${index}-${lineIndex}`}
              className="font-display text-xl leading-relaxed sm:text-2xl"
            >
              {line}
            </p>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 bg-paper px-5 py-3">
        <button
          type="button"
          className="rounded-lg px-3 py-2 text-sm font-medium text-sea-deep disabled:opacity-40"
          disabled={index <= 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
        >
          上一页
        </button>
        <div className="flex gap-1.5">
          {pages.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => setIndex(i)}
              className={`h-2.5 w-2.5 rounded-full ${
                i === index ? "bg-sea" : "bg-sea/25"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          className="rounded-lg bg-sea px-4 py-2 text-sm font-medium text-paper disabled:opacity-40"
          disabled={index >= pages.length - 1}
          onClick={() => setIndex((i) => Math.min(pages.length - 1, i + 1))}
        >
          下一页
        </button>
      </div>
    </div>
  );
}
