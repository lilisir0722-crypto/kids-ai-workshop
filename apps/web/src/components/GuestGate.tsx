"use client";

import { useState, type FormEvent } from "react";
import { apiPost } from "@/lib/api";
import { saveSession, type GuestSession } from "@/lib/session";

type Props = {
  onReady: (session: GuestSession) => void;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
};

export function GuestGate({
  onReady,
  title = "先取个岛上的名字",
  subtitle = "名字会出现在潮汐池里，大家能认出是你的生物。",
  ctaLabel = "开始体验课",
}: Props) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const display_name = name.trim();
    if (!display_name) {
      setError("先写一个名字哦");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const session = await apiPost<GuestSession>("/auth/guest", { display_name });
      saveSession(session);
      onReady(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : "创建失败");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-md space-y-6 rounded-3xl border border-sea/20 bg-paper/95 px-6 py-8 shadow-lg">
      <div>
        <h2 className="font-display text-3xl text-ink">{title}</h2>
        <p className="mt-2 text-sm text-ink/70">{subtitle}</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-sea-deep">孩子怎么称呼</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={16}
            placeholder="例如：乐乐"
            className="w-full rounded-xl border border-sea/20 bg-paper px-4 py-3 text-base outline-none focus:border-sea focus:ring-2 focus:ring-foam"
            autoFocus
          />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-leaf px-5 py-3.5 text-base font-medium text-paper disabled:opacity-50"
        >
          {busy ? "正在上船…" : ctaLabel}
        </button>
      </form>
    </section>
  );
}
