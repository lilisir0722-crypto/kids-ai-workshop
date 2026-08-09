"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";

type SummaryItem = {
  built: string;
  practiced: string;
  reflection: string;
  work_id: string;
  lesson_id: string;
};

const CHILD_ID = 1;

export default function ParentPage() {
  const [items, setItems] = useState<SummaryItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiGet<SummaryItem[]>(`/parent/summary?child_id=${CHILD_ID}`)
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "加载失败");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-paper via-sand/30 to-foam/25 text-ink">
      <div className="mx-auto max-w-2xl px-6 py-10">
        <Link
          href="/"
          className="text-sm font-medium text-sea-deep/80 hover:text-sea-deep"
        >
          ← 灵感岛
        </Link>

        <header className="mt-6 mb-10">
          <p className="text-sm font-medium text-leaf">给家长的学习报告</p>
          <h1 className="font-display mt-2 text-4xl sm:text-5xl">学习证明</h1>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-ink/75">
            这里记录孩子完成了什么、练习了什么技能、以及他自己怎么说——不是分数榜，而是一份看得见的学习痕迹。
          </p>
        </header>

        {error ? (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        ) : null}

        {items === null && !error ? (
          <p className="text-ink/60">正在整理学习记录…</p>
        ) : null}

        {items && items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sea/25 bg-paper/70 px-5 py-8">
            <p className="text-ink/80">还没有完成的作品记录。</p>
            <Link
              href="/lesson/lesson_01"
              className="mt-4 inline-flex rounded-xl bg-leaf px-5 py-3 text-sm font-medium text-paper"
            >
              带孩子体验第 1 课
            </Link>
          </div>
        ) : null}

        {items && items.length > 0 ? (
          <ol className="space-y-6">
            {items.map((item) => (
              <li
                key={item.work_id}
                className="border-b border-sand-deep/40 pb-6 last:border-none"
              >
                <p className="font-display text-xl text-sea-deep">
                  {item.built}
                </p>
                <dl className="mt-4 space-y-3 text-sm leading-relaxed">
                  <div>
                    <dt className="font-medium text-ink/50">做了什么</dt>
                    <dd className="mt-0.5 text-base text-ink/90">{item.built}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-ink/50">练了什么</dt>
                    <dd className="mt-0.5 text-base text-ink/90">
                      {item.practiced}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium text-ink/50">孩子怎么说</dt>
                    <dd className="mt-0.5 text-base text-ink/90">
                      {item.reflection || "（尚未填写小结）"}
                    </dd>
                  </div>
                </dl>
                <Link
                  href={`/work/${item.work_id}`}
                  className="mt-4 inline-block text-sm font-medium text-sea underline-offset-2 hover:underline"
                >
                  查看作品 →
                </Link>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </main>
  );
}
