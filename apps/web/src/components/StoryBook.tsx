"use client";

import { useState } from "react";
import type { StoryPage } from "@/lib/types";

type Props = {
  pages: StoryPage[];
  title?: string;
};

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

  return (
    <div className="overflow-hidden rounded-2xl border border-sea/15 bg-paper/90 shadow-sm">
      {title ? (
        <p className="border-b border-sand-deep/40 px-5 py-3 font-display text-lg text-sea-deep">
          {title}
        </p>
      ) : null}
      <div className="min-h-[220px] px-6 py-8 sm:px-10">
        <p className="text-xs font-medium tracking-wide text-sea/80">
          第 {index + 1} / {pages.length} 页
        </p>
        <h3 className="font-display mt-3 text-2xl text-ink">{page.title}</h3>
        <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-ink/90">
          {page.body}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-sand-deep/40 px-5 py-3">
        <button
          type="button"
          className="rounded-lg px-3 py-2 text-sm font-medium text-sea-deep disabled:opacity-40"
          disabled={index <= 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
        >
          上一页
        </button>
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
