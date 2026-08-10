"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PromptCompare } from "@/components/PromptCompare";
import { StoryBook } from "@/components/StoryBook";
import { apiGet } from "@/lib/api";
import type { StoryComparison, StoryPage } from "@/lib/types";

type WorkPublic = {
  id: string;
  title: string;
  pages: StoryPage[];
  comparison?: StoryComparison | null;
  child_display_name: string;
  knowledge_point: string;
  reflection: string;
  lesson_id: string;
};

export default function WorkPage() {
  const params = useParams<{ id: string }>();
  const [work, setWork] = useState<WorkPublic | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiGet<WorkPublic>(`/works/${params.id}`)
      .then((data) => {
        if (!cancelled) setWork(data);
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "加载失败");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("复制失败，请手动复制地址栏链接");
    }
  }

  if (error && !work) {
    return (
      <main className="mx-auto min-h-screen max-w-2xl px-6 py-16 text-ink">
        <p className="text-red-700">{error}</p>
        <Link href="/" className="mt-4 inline-block text-sea underline">
          回首页
        </Link>
      </main>
    );
  }

  if (!work) {
    return (
      <main className="mx-auto min-h-screen max-w-2xl px-6 py-16 text-ink/60">
        正在打开作品…
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-foam/30 via-paper to-sand/40 text-ink">
      <div className="mx-auto max-w-2xl space-y-8 px-6 py-10">
        <Link
          href="/"
          className="text-sm font-medium text-sea-deep/80 hover:text-sea-deep"
        >
          ← 灵感岛
        </Link>

        <header>
          <p className="text-sm text-ink/60">
            {work.child_display_name} 指挥 AI 的创作
          </p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl">{work.title}</h1>
          <p className="mt-3 text-sm text-ink/65">
            本课练习：{work.knowledge_point}
          </p>
        </header>

        {work.comparison ? (
          <PromptCompare comparison={work.comparison} />
        ) : null}

        <StoryBook pages={work.pages} title="带封面故事书" />

        {work.reflection ? (
          <p className="rounded-2xl bg-sand/40 px-4 py-3 text-sm text-ink/80">
            孩子说：{work.reflection}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={copyLink}
            className="rounded-xl bg-sea px-5 py-3 text-sm font-medium text-paper"
          >
            {copied ? "链接已复制" : "复制分享链接"}
          </button>
          <Link
            href="/parent"
            className="rounded-xl border border-ink/20 px-5 py-3 text-sm font-medium"
          >
            家长看学习证明
          </Link>
        </div>

        {error ? <p className="text-sm text-red-700">{error}</p> : null}
      </div>
    </main>
  );
}
