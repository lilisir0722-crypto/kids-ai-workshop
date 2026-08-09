"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LessonGenerate } from "@/components/LessonGenerate";
import { LessonPractice } from "@/components/LessonPractice";
import { LessonReflect } from "@/components/LessonReflect";
import { LessonTeach } from "@/components/LessonTeach";
import { apiGet, apiPost } from "@/lib/api";
import type {
  Lesson,
  PracticeSlots,
  SessionState,
  StoryPage,
} from "@/lib/types";

const CHILD_ID = 1;

const EMPTY_SLOTS: PracticeSlots = {
  who: "",
  where: "",
  doing: "",
  detail: "",
};

function parsePractice(raw: string, fallback: PracticeSlots): PracticeSlots {
  try {
    const parsed = JSON.parse(raw || "{}") as Partial<PracticeSlots>;
    return {
      who: parsed.who ?? fallback.who,
      where: parsed.where ?? fallback.where,
      doing: parsed.doing ?? fallback.doing,
      detail: parsed.detail ?? fallback.detail,
    };
  } catch {
    return fallback;
  }
}

export default function LessonPage() {
  const params = useParams<{ id: string }>();
  const lessonId = params.id;
  const router = useRouter();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [stage, setStage] = useState("teach");
  const [slots, setSlots] = useState<PracticeSlots>(EMPTY_SLOTS);
  const [pages, setPages] = useState<StoryPage[]>([]);
  const [workId, setWorkId] = useState<string | null>(null);
  const [reflection, setReflection] = useState("");
  const [revisionsUsed, setRevisionsUsed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [lessonData, session] = await Promise.all([
          apiGet<Lesson>(`/lessons/${lessonId}`),
          apiGet<SessionState>(`/sessions/${lessonId}?child_id=${CHILD_ID}`),
        ]);
        if (cancelled) return;
        setLesson(lessonData);
        setStage(session.stage);
        setSlots(
          parsePractice(session.practice_json, lessonData.stages.practice.starter),
        );
        setReflection(session.reflection || "");
        if (session.stage === "reflect" || session.stage === "done") {
          const summary = await apiGet<
            { work_id: string; lesson_id: string }[]
          >(`/parent/summary?child_id=${CHILD_ID}`);
          if (cancelled) return;
          const match = summary.find((item) => item.lesson_id === lessonId);
          if (match) setWorkId(match.work_id);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "加载失败");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  async function advance(
    current: string,
    extra?: { practice?: PracticeSlots; reflection?: string },
  ) {
    const next = await apiPost<SessionState>(`/sessions/${lessonId}/advance`, {
      stage: current,
      child_id: CHILD_ID,
      ...extra,
    });
    setStage(next.stage);
    return next;
  }

  async function handleTeachContinue() {
    setBusy(true);
    setError(null);
    try {
      await advance("teach");
    } catch (e) {
      setError(e instanceof Error ? e.message : "推进失败");
    } finally {
      setBusy(false);
    }
  }

  async function handlePracticeContinue() {
    setBusy(true);
    setError(null);
    try {
      await advance("practice", { practice: slots });
    } catch (e) {
      setError(e instanceof Error ? e.message : "推进失败");
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerate() {
    if (!lesson) return;
    const max = lesson.stages.generate.max_revisions;
    if (pages.length > 0 && revisionsUsed >= max) {
      setError("已经改过多次啦，可以保存作品了");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await apiPost<{ pages: StoryPage[] }>("/generate/story", {
        child_id: CHILD_ID,
        lesson_id: lessonId,
        ...slots,
      });
      setPages(result.pages);
      if (pages.length > 0) {
        setRevisionsUsed((n) => n + 1);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成失败");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveWork() {
    if (!lesson || !pages.length) return;
    setBusy(true);
    setError(null);
    try {
      const promptText = [slots.who, slots.where, slots.doing, slots.detail]
        .filter(Boolean)
        .join("，");
      const work = await apiPost<{ id: string }>("/works", {
        child_id: CHILD_ID,
        lesson_id: lessonId,
        title: `${slots.who}的故事`,
        pages,
        prompt_text: promptText,
      });
      setWorkId(work.id);
      await advance("generate");
    } catch (e) {
      setError(e instanceof Error ? e.message : "保存失败");
    } finally {
      setBusy(false);
    }
  }

  async function handleReflectContinue() {
    if (!workId) {
      setError("还没有保存作品，请先回到生成步骤");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await advance("reflect", { reflection });
      router.push(`/work/${workId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "提交失败");
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto min-h-screen max-w-2xl px-6 py-16 text-ink">
        <p className="text-ink/60">正在打开课程…</p>
      </main>
    );
  }

  if (error && !lesson) {
    return (
      <main className="mx-auto min-h-screen max-w-2xl px-6 py-16 text-ink">
        <p className="text-red-700">{error}</p>
        <Link href="/" className="mt-4 inline-block text-sea underline">
          回首页
        </Link>
      </main>
    );
  }

  if (!lesson) return null;

  const maxRevisions = lesson.stages.generate.max_revisions;
  const revisionsLeft = Math.max(0, maxRevisions - revisionsUsed);
  const stageLabel: Record<string, string> = {
    teach: "认识方法",
    practice: "动手练习",
    generate: "创作作品",
    reflect: "学习小结",
    done: "已完成",
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-foam/40 via-paper to-sand/50 text-ink">
      <div className="mx-auto max-w-2xl px-6 py-10">
        <Link
          href="/"
          className="text-sm font-medium text-sea-deep/80 hover:text-sea-deep"
        >
          ← 灵感岛
        </Link>
        <header className="mt-6 mb-10">
          <p className="text-sm font-medium text-leaf">{lesson.ip}</p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl">{lesson.title}</h1>
          <p className="mt-2 text-sm text-ink/60">
            当前：{stageLabel[stage] ?? stage}
          </p>
        </header>

        {error ? (
          <p className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        ) : null}

        {stage === "teach" ? (
          <LessonTeach
            lesson={lesson}
            busy={busy}
            onContinue={handleTeachContinue}
          />
        ) : null}

        {stage === "practice" ? (
          <LessonPractice
            lesson={lesson}
            values={slots}
            busy={busy}
            onChange={setSlots}
            onContinue={handlePracticeContinue}
          />
        ) : null}

        {stage === "generate" ? (
          <LessonGenerate
            lesson={lesson}
            slots={slots}
            pages={pages}
            revisionsLeft={revisionsLeft}
            busy={busy}
            onSlotsChange={setSlots}
            onGenerate={handleGenerate}
            onSave={handleSaveWork}
          />
        ) : null}

        {stage === "reflect" ? (
          <LessonReflect
            lesson={lesson}
            value={reflection}
            busy={busy}
            onChange={setReflection}
            onContinue={handleReflectContinue}
          />
        ) : null}

        {stage === "done" ? (
          <section className="space-y-4">
            <h2 className="font-display text-3xl">这节课已经完成</h2>
            <p className="text-ink/75">
              可以再看看作品，或请家长打开学习证明。
            </p>
            <div className="flex flex-wrap gap-3">
              {workId ? (
                <Link
                  href={`/work/${workId}`}
                  className="rounded-xl bg-leaf px-5 py-3 text-paper"
                >
                  查看作品
                </Link>
              ) : null}
              <Link
                href="/parent"
                className="rounded-xl border border-ink/20 px-5 py-3"
              >
                家长学习证明
              </Link>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
