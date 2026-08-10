"use client";

import Link from "next/link";

/** Easter-egg entry: detailed prompt → LLM image → phone / ¥0.1. Stub for now. */
export default function DeepCreatePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-sea/15 via-paper to-sand/40 text-ink">
      <div className="mx-auto max-w-lg px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/pond"
          className="text-sm font-medium text-sea-deep/80 hover:text-sea-deep"
        >
          ← 潮汐池
        </Link>

        <header className="mt-8">
          <p className="text-sm font-medium text-leaf">灵感岛 · 彩蛋</p>
          <h1 className="font-display mt-2 text-3xl leading-tight sm:text-4xl">
            深度创作
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink/70">
            用一段更细的描述，让 AI 画一张专属画像。正式开放时会先留手机号；已经留过的，支付 0.1
            元即可再画一张。
          </p>
        </header>

        <div className="mt-10 rounded-3xl bg-sand/50 px-5 py-10 text-center ring-1 ring-ink/10">
          <p className="font-display text-xl text-sea-deep">即将开放</p>
          <p className="mt-2 text-sm text-ink/55">先去潮汐池放一只你的生物吧</p>
          <Link
            href="/lesson/lesson_01?to=practice"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-2xl bg-leaf px-6 py-3 text-base font-medium text-paper"
          >
            先去练习 →
          </Link>
        </div>
      </div>
    </main>
  );
}
