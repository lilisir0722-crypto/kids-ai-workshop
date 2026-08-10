"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { TideCreature } from "@/components/TideCreature";
import { apiGet } from "@/lib/api";
import type { CreatureAppearance } from "@/lib/types";

type CreatureDetail = {
  id: string;
  name: string;
  owner_name: string;
  appearance: CreatureAppearance;
  clarity_score: number;
  clarity_reasons?: string[];
  prompt_text: string;
  pick_reason?: string;
  reflection: string;
  knowledge_point: string;
};

export default function CreaturePage() {
  const params = useParams<{ id: string }>();
  const [creature, setCreature] = useState<CreatureDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiGet<CreatureDetail>(`/creatures/${params.id}`)
      .then((data) => {
        if (!cancelled) setCreature(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "加载失败");
      });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  if (error && !creature) {
    return (
      <main className="mx-auto min-h-screen max-w-2xl px-6 py-16 text-ink">
        <p className="text-red-700">{error}</p>
        <Link href="/pond" className="mt-4 inline-block text-sea underline">
          回潮汐池
        </Link>
      </main>
    );
  }

  if (!creature) {
    return (
      <main className="mx-auto min-h-screen max-w-2xl px-6 py-16 text-ink/60">
        正在打开生物卡片…
      </main>
    );
  }

  const reasons = creature.clarity_reasons?.filter(Boolean) ?? [];

  return (
    <main className="min-h-screen bg-gradient-to-b from-foam/30 via-paper to-sand/40 text-ink">
      <div className="mx-auto max-w-2xl px-6 py-10">
        <Link href="/pond" className="text-sm font-medium text-sea-deep/80 hover:text-sea-deep">
          ← 潮汐池
        </Link>
        <header className="mt-6 mb-8">
          <p className="text-sm text-ink/60">{creature.owner_name} 放进来的</p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl">{creature.name}</h1>
          <p className="mt-2 text-sm text-ink/65">本课：{creature.knowledge_point}</p>
        </header>

        <div className="rounded-3xl bg-gradient-to-br from-sea to-sea-deep px-6 py-10 text-center text-paper">
          <p className="text-xs font-semibold text-amber-200">
            说清楚分 {creature.clarity_score}
          </p>
          <div className="mt-4 flex justify-center">
            <TideCreature appearance={creature.appearance} size={120} />
          </div>
        </div>

        <section className="mt-6 space-y-4">
          <div className="rounded-2xl bg-sand/40 px-4 py-3">
            <p className="text-xs font-medium text-ink/45">当时写的指令</p>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink/90">
              {creature.prompt_text || "（没有留下指令）"}
            </p>
          </div>

          <div className="rounded-2xl bg-foam/35 px-4 py-3">
            <p className="text-xs font-medium text-ink/45">
              评分依据 · 说清楚分 {creature.clarity_score}
            </p>
            {reasons.length > 0 ? (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink/85">
                {reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-ink/70">分越高，外形写得越具体。</p>
            )}
          </div>

          {creature.reflection ? (
            <p className="rounded-2xl bg-foam/40 px-4 py-3 text-sm text-ink/85">
              孩子说：{creature.reflection}
            </p>
          ) : null}
        </section>

        <Link
          href={`/pond?highlight=${creature.id}`}
          className="mt-8 inline-flex rounded-xl bg-leaf px-5 py-3 text-sm font-medium text-paper"
        >
          在潮汐池里找它
        </Link>
      </div>
    </main>
  );
}
