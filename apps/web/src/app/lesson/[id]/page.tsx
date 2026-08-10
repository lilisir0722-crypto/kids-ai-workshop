"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { LessonPractice } from "@/components/LessonPractice";
import { LessonTeach } from "@/components/LessonTeach";
import { GuestGate } from "@/components/GuestGate";
import { VoiceToggle } from "@/components/VoiceToggle";
import { apiGet, apiPost } from "@/lib/api";
import { STAGE_NARRATION } from "@/lib/lessonNarration";
import { loadSession, type GuestSession } from "@/lib/session";
import { getVoiceEnabled, speakLessonLine, stopSpeaking } from "@/lib/speech";
import type {
  CreatureAppearance,
  CreatureGenerateResult,
  Lesson,
  PracticeSlots,
  SessionState,
} from "@/lib/types";

const STAGES = [
  { id: "teach", label: "认识" },
  { id: "practice", label: "练习" },
] as const;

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

function stageIndex(stage: string): number {
  const i = STAGES.findIndex((s) => s.id === stage);
  if (stage === "done" || stage === "reflect") return STAGES.length;
  return Math.max(0, i);
}

function LessonPageInner() {
  const params = useParams<{ id: string }>();
  const lessonId = params.id;
  const router = useRouter();
  const search = useSearchParams();
  const wantPractice = search.get("to") === "practice";

  const [guest, setGuest] = useState<GuestSession | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [sessionStage, setSessionStage] = useState("teach");
  const [view, setView] = useState<"teach" | "practice">("teach");
  const [slots, setSlots] = useState<PracticeSlots>(EMPTY_SLOTS);
  const [appearance, setAppearance] = useState<CreatureAppearance | null>(null);
  const [clarityScore, setClarityScore] = useState(0);
  const [clarityReasons, setClarityReasons] = useState<string[]>([]);
  const [promptText, setPromptText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);
  const lastNarratedStage = useRef<string | null>(null);
  const touchStartX = useRef<number | null>(null);
  const childId = guest?.child_id ?? null;

  useEffect(() => {
    setGuest(loadSession());
    setVoiceOn(getVoiceEnabled());
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    if (loading || !lesson || !guest) return;
    const line = STAGE_NARRATION[view];
    if (!line) return;
    if (lastNarratedStage.current === view) return;
    lastNarratedStage.current = view;
    speakLessonLine(line, voiceOn);
  }, [view, loading, lesson, voiceOn, guest]);

  useEffect(() => {
    if (!guest) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [lessonData, session] = await Promise.all([
          apiGet<Lesson>(`/lessons/${lessonId}`),
          apiGet<SessionState>(
            `/sessions/${lessonId}?child_id=${guest!.child_id}`,
          ),
        ]);
        if (cancelled) return;
        setLesson(lessonData);

        // 「我也要放一只」→ always land on practice (re-open if already done).
        if (wantPractice) {
          let current = session;
          if (
            current.stage === "done" ||
            current.stage === "reflect" ||
            current.stage === "generate"
          ) {
            current = await apiPost<SessionState>(
              `/sessions/${lessonId}/reset?child_id=${guest!.child_id}`,
              {},
            );
          }
          if (current.stage === "teach") {
            current = await apiPost<SessionState>(
              `/sessions/${lessonId}/advance`,
              { stage: "teach", child_id: guest!.child_id },
            );
          }
          if (cancelled) return;
          setSessionStage("practice");
          setView("practice");
          setSlots(EMPTY_SLOTS);
          setAppearance(null);
          lastNarratedStage.current = null;
          router.replace(`/lesson/${lessonId}`);
          return;
        }

        setSlots(parsePractice(session.practice_json, EMPTY_SLOTS));

        // Finished (or legacy reflect) → pond; stuck on removed generate → practice.
        if (session.stage === "done" || session.stage === "reflect") {
          const summary = await apiGet<
            { work_id: string; lesson_id: string; kind?: string }[]
          >(`/parent/summary?child_id=${guest!.child_id}`);
          if (cancelled) return;
          const match = summary.find((item) => item.lesson_id === lessonId);
          router.replace(
            match ? `/pond?highlight=${match.work_id}` : "/pond",
          );
          return;
        }
        const next =
          session.stage === "generate" ? "practice" : session.stage;
        setSessionStage(next);
        setView(next === "practice" ? "practice" : "teach");
        setAppearance(null);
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
  }, [lessonId, guest, router, wantPractice]);

  async function advance(
    current: string,
    extra?: { practice?: PracticeSlots },
  ) {
    if (!childId) throw new Error("请先取名");
    const next = await apiPost<SessionState>(`/sessions/${lessonId}/advance`, {
      stage: current,
      child_id: childId,
      ...extra,
    });
    setSessionStage(next.stage);
    if (next.stage === "practice" || next.stage === "teach") {
      setView(next.stage);
    }
    return next;
  }

  async function goToView(next: "teach" | "practice") {
    if (next === view || busy) return;
    if (next === "teach") {
      setView("teach");
      return;
    }
    // practice
    if (sessionStage === "teach") {
      setBusy(true);
      setError(null);
      try {
        await advance("teach");
      } catch (e) {
        setError(e instanceof Error ? e.message : "推进失败");
      } finally {
        setBusy(false);
      }
      return;
    }
    setView("practice");
  }

  async function handleTeachContinue() {
    await goToView("practice");
  }

  function onTouchStart(e: TouchEvent) {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  }

  function onTouchEnd(e: TouchEvent) {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start == null) return;
    const end = e.changedTouches[0]?.clientX ?? start;
    const dx = end - start;
    if (Math.abs(dx) < 56) return;
    if (dx < 0) void goToView("practice");
    else void goToView("teach");
  }

  const handleGenerate = useCallback(async () => {
    if (!lesson || !childId) return;
    setBusy(true);
    setError(null);
    try {
      const result = await apiPost<CreatureGenerateResult>("/generate/creature", {
        child_id: childId,
        lesson_id: lessonId,
        ...slots,
      });
      setAppearance(result.appearance);
      setClarityScore(result.clarity_score);
      setClarityReasons(result.clarity_reasons ?? []);
      setPromptText(result.prompt_text);
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成失败");
    } finally {
      setBusy(false);
    }
  }, [lesson, lessonId, slots, childId]);

  async function handleReleaseCreature() {
    if (!lesson || !childId || !appearance) return;
    setBusy(true);
    setError(null);
    try {
      await advance("practice", { practice: slots });
      const saved = await apiPost<{ id: string }>("/creatures", {
        child_id: childId,
        lesson_id: lessonId,
        ...slots,
        appearance,
        clarity_score: clarityScore,
        clarity_reasons: clarityReasons,
        prompt_text: promptText,
      });
      router.push(`/pond?highlight=${saved.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "放入失败");
      setBusy(false);
    }
  }

  async function handleRestart() {
    setBusy(true);
    setError(null);
    try {
      if (!childId) return;
      const session = await apiPost<SessionState>(
        `/sessions/${lessonId}/reset?child_id=${childId}`,
        {},
      );
      setSessionStage(session.stage);
      setView(session.stage === "practice" ? "practice" : "teach");
      setSlots(EMPTY_SLOTS);
      setAppearance(null);
      lastNarratedStage.current = null;
      stopSpeaking();
    } catch (e) {
      setError(e instanceof Error ? e.message : "重开失败");
    } finally {
      setBusy(false);
    }
  }

  if (!guest) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-foam/40 via-paper to-sand/50 px-6 py-16 text-ink">
        <div className="w-full max-w-md space-y-4">
          <Link href="/" className="text-sm font-medium text-sea-deep/80">
            ← 灵感岛
          </Link>
          <GuestGate onReady={setGuest} />
        </div>
      </main>
    );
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

  const currentStep = stageIndex(view);

  return (
    <main className="min-h-screen bg-gradient-to-b from-foam/40 via-paper to-sand/50 text-ink">
      <div className="mx-auto max-w-2xl px-4 py-6 pb-10 sm:px-6 sm:py-10">
        <div className="flex items-start justify-between gap-3">
          <Link
            href="/"
            className="shrink-0 pt-0.5 text-sm font-medium text-sea-deep/80 hover:text-sea-deep"
          >
            ← 灵感岛
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-sm">
            <VoiceToggle onChange={setVoiceOn} />
            <Link href="/pond" className="text-sea hover:underline">
              潮汐池
            </Link>
            <button
              type="button"
              disabled={busy}
              onClick={handleRestart}
              className="text-ink/50 underline-offset-2 hover:text-ink/80 hover:underline disabled:opacity-40"
            >
              重开
            </button>
          </div>
        </div>

        <header className="mt-5 mb-6 sm:mt-6 sm:mb-8">
          <p className="text-sm font-medium text-leaf">
            {lesson.ip} · 体验第 1 课 · {guest.display_name}
          </p>

          <ol className="mt-4 grid grid-cols-2 gap-2">
            {STAGES.map((s, i) => {
              const done =
                sessionStage === "practice" || sessionStage === "done"
                  ? i === 0
                  : i < currentStep;
              const active = s.id === view;
              return (
                <li key={s.id} className="flex flex-col items-center gap-1.5 text-center">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void goToView(s.id)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition active:scale-95 disabled:opacity-50 ${
                      active
                        ? "bg-sea text-paper ring-4 ring-foam"
                        : done
                          ? "bg-leaf text-paper"
                          : "bg-sand text-ink/40"
                    }`}
                    aria-current={active ? "step" : undefined}
                    aria-label={`切换到${s.label}`}
                  >
                    {done && !active ? "✓" : i + 1}
                  </button>
                  <span
                    className={`text-xs font-medium ${
                      active ? "text-sea-deep" : "text-ink/45"
                    }`}
                  >
                    {s.label}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-center text-[11px] text-ink/35">
            左右滑动可切换
          </p>
        </header>

        {error ? (
          <p className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        ) : null}

        <div
          className="touch-pan-y"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {view === "teach" ? (
            <LessonTeach
              lesson={lesson}
              busy={busy}
              voiceOn={voiceOn}
              onContinue={handleTeachContinue}
            />
          ) : null}

          {view === "practice" ? (
            <LessonPractice
              lesson={lesson}
              values={slots}
              busy={busy}
              appearance={appearance}
              clarityScore={clarityScore}
              clarityReasons={clarityReasons}
              promptText={promptText}
              onChange={(next) => {
                setSlots(next);
                if (appearance) setAppearance(null);
              }}
              onGenerate={handleGenerate}
              onEdit={() => setAppearance(null)}
              onRelease={handleReleaseCreature}
            />
          ) : null}
        </div>
      </div>
    </main>
  );
}

export default function LessonPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen max-w-2xl px-6 py-16 text-ink">
          <p className="text-ink/60">正在打开课程…</p>
        </main>
      }
    >
      <LessonPageInner />
    </Suspense>
  );
}
