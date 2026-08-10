"use client";

import { useEffect, useState } from "react";
import { getVoiceEnabled, setVoiceEnabled, stopSpeaking } from "@/lib/speech";

type Props = {
  onChange?: (on: boolean) => void;
};

export function VoiceToggle({ onChange }: Props) {
  const [on, setOn] = useState(true);

  useEffect(() => {
    setOn(getVoiceEnabled());
  }, []);

  function toggle() {
    const next = !on;
    setOn(next);
    setVoiceEnabled(next);
    if (!next) stopSpeaking();
    onChange?.(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-full border border-sea/25 bg-paper/80 px-3 py-1.5 text-xs font-medium text-sea-deep backdrop-blur-sm"
      aria-pressed={on}
      title={on ? "关闭旁白" : "打开旁白"}
    >
      {on ? "旁白开" : "旁白关"}
    </button>
  );
}
