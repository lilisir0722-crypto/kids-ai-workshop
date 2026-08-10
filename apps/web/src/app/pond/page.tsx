"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { TidePool } from "@/components/TidePool";
import { apiGet } from "@/lib/api";
import { loadSession } from "@/lib/session";
import type { PondResponse } from "@/lib/types";

function PondInner() {
  const search = useSearchParams();
  const highlight = search.get("highlight");
  const [pond, setPond] = useState<PondResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [myChildId, setMyChildId] = useState<number | null>(null);

  useEffect(() => {
    setMyChildId(loadSession()?.child_id ?? null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const qs =
      myChildId != null ? `?child_id=${myChildId}&top=20` : "?top=20";
    apiGet<PondResponse>(`/pond${qs}`)
      .then((data) => {
        if (!cancelled) setPond(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "加载失败");
      });
    return () => {
      cancelled = true;
    };
  }, [myChildId]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-sea/20 via-paper to-sand/40 text-ink">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="text-sm font-medium text-sea-deep/80 hover:text-sea-deep">
            ← 灵感岛
          </Link>
          <Link
            href="/lesson/lesson_01?to=practice"
            className="rounded-xl bg-leaf px-4 py-2 text-sm font-medium text-paper"
          >
            我也要放一只
          </Link>
        </div>

        <header className="mt-6 mb-4">
          <h1 className="font-display text-4xl sm:text-5xl">灵感潮汐池</h1>
        </header>

        <div className="mb-6">
          <Link
            href="/deep-create"
            className="flex min-h-12 w-full items-center justify-center rounded-2xl bg-sea px-5 py-3 text-base font-medium text-paper transition active:scale-[0.99] hover:bg-sea-deep sm:w-auto sm:inline-flex"
          >
            我要深度创作
          </Link>
          <p className="mt-2 text-xs text-ink/45">写更细的描述，生成一张专属画像</p>
        </div>

        {error ? (
          <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
        ) : null}

        {pond === null ? (
          <p className="rounded-3xl bg-sea/80 px-6 py-20 text-center text-paper/80">
            潮水正在涌上来…
          </p>
        ) : (
          <TidePool
            creatures={pond.creatures}
            highlightId={highlight}
            myChildId={myChildId}
          />
        )}
      </div>
    </main>
  );
}

export default function PondPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen max-w-3xl px-6 py-16 text-ink/60">
          正在打开潮汐池…
        </main>
      }
    >
      <PondInner />
    </Suspense>
  );
}
