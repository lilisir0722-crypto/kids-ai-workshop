"use client";

import Link from "next/link";
import { TideCreature } from "@/components/TideCreature";
import { DEMO_CREATURE_COMPARISON } from "@/components/CreatureCompare";

function IslandScene() {
  const hero = DEMO_CREATURE_COMPARISON.specific;
  const plain = DEMO_CREATURE_COMPARISON.comparison.vague_appearance;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="island-sky absolute inset-0" />
      <div className="home-rays absolute inset-0" />
      <div className="island-wave-band absolute inset-0 opacity-45" />
      <div className="home-caustic absolute inset-x-0 bottom-0 h-[55%]" />
      <div className="home-grain absolute inset-0 opacity-[0.4]" />

      <div className="home-sun absolute -right-[4%] -top-[2%] h-44 w-44 sm:h-64 sm:w-64" />

      <svg
        className="absolute bottom-[26%] left-1/2 w-[150%] max-w-none -translate-x-1/2 opacity-95 home-island-drift"
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMax slice"
      >
        <path
          d="M0 220 C160 180 280 250 460 210 C640 170 780 250 960 200 C1140 150 1280 230 1440 190 L1440 420 L0 420 Z"
          fill="var(--sea)"
          opacity="0.5"
        />
        <path
          d="M0 280 C200 240 360 320 540 270 C740 210 920 320 1120 260 C1280 220 1360 280 1440 250 L1440 420 L0 420 Z"
          fill="var(--sea-deep)"
          opacity="0.8"
        />
        <ellipse cx="720" cy="300" rx="320" ry="74" fill="var(--sand)" />
        <ellipse cx="720" cy="284" rx="230" ry="50" fill="var(--sand-deep)" opacity="0.55" />
        <g transform="translate(655 168)">
          <rect x="55" y="55" width="16" height="78" rx="4" fill="#6b4423" />
          <ellipse cx="63" cy="48" rx="64" ry="34" fill="var(--leaf)" />
          <ellipse cx="28" cy="68" rx="36" ry="20" fill="var(--leaf-bright)" />
          <ellipse cx="100" cy="70" rx="38" ry="22" fill="var(--leaf-bright)" />
        </g>
      </svg>

      {/* Soft glow under hero fish */}
      <div className="home-creature-glow absolute bottom-[10%] left-[4%] h-40 w-52 sm:left-[10%] sm:h-52 sm:w-64" />

      <div className="home-swim home-swim-a absolute bottom-[10%] left-[3%] sm:left-[10%]">
        <TideCreature appearance={hero} size={118} />
      </div>
      <div className="home-swim home-swim-b absolute bottom-[6%] right-[2%] opacity-75 sm:right-[12%]">
        <TideCreature appearance={plain} size={64} />
      </div>
      <div className="home-swim home-swim-c absolute bottom-[24%] right-[22%] opacity-50 sm:bottom-[28%] sm:right-[30%]">
        <TideCreature appearance={hero} size={48} flip />
      </div>

      <span className="home-bubble absolute bottom-[18%] left-[40%] h-2.5 w-2.5 rounded-full bg-paper/50" />
      <span className="home-bubble home-bubble-2 absolute bottom-[12%] left-[55%] h-2 w-2 rounded-full bg-paper/40" />
      <span className="home-bubble home-bubble-3 absolute bottom-[22%] left-[70%] h-3 w-3 rounded-full bg-paper/35" />

      <span className="home-spark absolute left-[16%] top-[38%] h-2 w-2 rounded-full bg-paper" />
      <span className="home-spark home-spark-2 absolute left-[58%] top-[30%] h-2.5 w-2.5 rounded-full bg-sun" />
      <span className="home-spark home-spark-3 absolute right-[18%] top-[44%] h-1.5 w-1.5 rounded-full bg-paper/90" />
      <span className="home-spark home-spark-4 absolute left-[42%] top-[52%] h-1 w-1 rounded-full bg-foam" />
    </div>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden text-ink">
      <IslandScene />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col justify-end px-5 pb-12 pt-14 sm:justify-center sm:px-8 sm:pb-20 sm:pt-10">
        <p className="animate-rise font-display text-2xl leading-snug text-sea-deep sm:text-3xl md:text-4xl">
          小学 AI 创作课
        </p>
        <h1 className="home-title animate-rise-delay font-display mt-1 text-[4.5rem] leading-[0.9] tracking-tight text-ink sm:mt-2 sm:text-8xl md:text-[9.5rem]">
          灵感岛
        </h1>
        <p className="animate-rise-delay-2 mt-4 max-w-lg text-lg leading-relaxed text-ink/85 sm:mt-5 sm:text-xl">
          说具体，做出你的潮汐生物——放进池子，大家看得见是谁的。
        </p>

        <div className="animate-rise-delay-2 mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center">
          <Link
            href="/lesson/lesson_01"
            className="home-cta-primary inline-flex min-h-12 items-center justify-center rounded-2xl bg-leaf px-8 py-4 text-lg font-medium text-paper transition hover:bg-leaf-bright active:scale-[0.98]"
          >
            免费体验：放进潮汐池
          </Link>
          <Link
            href="/pond"
            className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-ink/25 bg-paper/40 px-8 py-4 text-lg font-medium text-ink backdrop-blur-md transition hover:bg-paper/70 active:scale-[0.98]"
          >
            先去潮汐池看看
          </Link>
        </div>
      </div>
    </main>
  );
}
