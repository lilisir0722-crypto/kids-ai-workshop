"use client";

import { useState, type FormEvent } from "react";
import { apiPost } from "@/lib/api";

type Props = {
  childId: number | null;
  displayName?: string;
  source?: string;
};

export function LeadCapture({
  childId,
  displayName = "",
  source = "lesson_01",
}: Props) {
  const [phone, setPhone] = useState("");
  const [wechat, setWechat] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!phone.trim() && !wechat.trim()) {
      setError("留一个手机号或微信号就行");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await apiPost("/leads", {
        child_id: childId,
        display_name: displayName,
        phone: phone.trim(),
        wechat: wechat.trim(),
        source,
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "提交失败");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-leaf/30 bg-leaf/10 px-4 py-4 text-sm text-ink/85">
        已收到。家长后续课与学习提醒会联系你——不是广告轰炸。
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-3 rounded-2xl border border-sea/20 bg-sand/40 px-4 py-4"
    >
      <div>
        <p className="font-display text-lg text-sea-deep">家长留下联系方式</p>
        <p className="mt-1 text-xs text-ink/60">
          方便发送后续课与学习证明。手机或微信填一项即可。
        </p>
      </div>
      <label className="block space-y-1">
        <span className="text-xs font-medium text-ink/55">手机号</span>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          inputMode="tel"
          className="w-full rounded-lg border border-sea/20 bg-paper px-3 py-2 text-sm outline-none focus:border-sea"
          placeholder="可选"
        />
      </label>
      <label className="block space-y-1">
        <span className="text-xs font-medium text-ink/55">微信号</span>
        <input
          value={wechat}
          onChange={(e) => setWechat(e.target.value)}
          className="w-full rounded-lg border border-sea/20 bg-paper px-3 py-2 text-sm outline-none focus:border-sea"
          placeholder="可选"
        />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <button
        type="submit"
        disabled={busy}
        className="rounded-xl bg-sea px-4 py-2.5 text-sm font-medium text-paper disabled:opacity-50"
      >
        {busy ? "提交中…" : "留给老师 / 领取后续课提醒"}
      </button>
    </form>
  );
}
