import Link from "next/link";

function IslandScene() {
  return (
    <svg
      className="absolute inset-0 h-full w-full animate-drift"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <ellipse cx="1080" cy="140" rx="70" ry="70" fill="var(--sun)" opacity="0.85" />
      <path
        d="M0 520 C180 470 320 560 500 520 C680 480 820 560 1000 510 C1180 460 1320 540 1440 500 L1440 900 L0 900 Z"
        fill="var(--sea)"
        opacity="0.55"
      />
      <path
        d="M0 600 C220 560 380 640 560 590 C760 530 940 640 1140 580 C1280 540 1360 600 1440 570 L1440 900 L0 900 Z"
        fill="var(--sea-deep)"
        opacity="0.7"
      />
      <ellipse cx="720" cy="620" rx="340" ry="90" fill="var(--sand)" />
      <ellipse cx="720" cy="600" rx="260" ry="60" fill="var(--sand-deep)" opacity="0.55" />
      <g transform="translate(640 470)">
        <rect x="70" y="40" width="18" height="90" rx="4" fill="#8b5a2b" />
        <ellipse cx="79" cy="30" rx="70" ry="36" fill="var(--leaf)" />
        <ellipse cx="40" cy="50" rx="40" ry="22" fill="var(--leaf-bright)" />
        <ellipse cx="118" cy="52" rx="42" ry="24" fill="var(--leaf-bright)" />
      </g>
      <path
        d="M980 560 L995 480 L1010 560 Z"
        fill="#c4a484"
      />
      <circle cx="995" cy="470" r="28" fill="var(--leaf)" />
      <circle cx="970" cy="485" r="18" fill="var(--leaf-bright)" />
      <circle cx="1020" cy="488" r="16" fill="var(--leaf-bright)" />
    </svg>
  );
}

export default function Home() {
  return (
    <main className="island-sky relative min-h-screen overflow-hidden text-ink">
      <div className="island-wave-band pointer-events-none absolute inset-0 opacity-60" />
      <IslandScene />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col justify-end px-6 pb-16 pt-24 sm:justify-center sm:pb-24 sm:pt-16">
        <p className="animate-rise font-body text-sm font-medium tracking-[0.2em] text-sea-deep/90 sm:text-base">
          小学 AI 创作课
        </p>
        <h1 className="animate-rise-delay font-display mt-3 text-6xl leading-none text-ink sm:text-8xl md:text-9xl">
          灵感岛
        </h1>
        <p className="animate-rise-delay-2 mt-5 max-w-md text-lg leading-relaxed text-ink/85 sm:text-xl">
          学会一个 AI 小技能，留下能分享的作品
        </p>

        <div className="animate-rise-delay-2 mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/lesson/lesson_01"
            className="inline-flex items-center justify-center rounded-xl bg-leaf px-7 py-3.5 text-base font-medium text-paper transition hover:bg-leaf-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
          >
            免费体验第 1 课
          </Link>
          <Link
            href="/parent"
            className="inline-flex items-center justify-center rounded-xl border border-ink/25 bg-paper/40 px-7 py-3.5 text-base font-medium text-ink backdrop-blur-sm transition hover:bg-paper/70"
          >
            家长看学习证明
          </Link>
        </div>
      </div>
    </main>
  );
}
