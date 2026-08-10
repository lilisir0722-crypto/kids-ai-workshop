const STORAGE_KEY = "island_voice_on";

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://127.0.0.1:8010";

let currentAudio: HTMLAudioElement | null = null;
let objectUrl: string | null = null;
let speakSeq = 0;

export function getVoiceEnabled(): boolean {
  if (typeof window === "undefined") return true;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) return true;
  return raw === "1";
}

export function setVoiceEnabled(on: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, on ? "1" : "0");
  if (!on) stopSpeaking();
}

export function stopSpeaking(): void {
  speakSeq += 1;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = "";
    currentAudio = null;
  }
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

/** Make “AI” speak as 诶艾 (client-side mirror of API normalize). */
export function pronounceForSpeech(text: string): string {
  return text
    .replace(/\bA\.I\./g, "诶艾")
    .replace(/\bAI\b/g, "诶艾")
    .replace(/AI/g, "诶艾");
}

/**
 * Speak lesson guidance via Edge neural TTS (API `/tts`).
 * Resolves when playback ends (or immediately if disabled / empty).
 * Falls back to browser speechSynthesis if the API is unreachable.
 */
export function speakLessonLine(text: string, enabled: boolean): Promise<void> {
  if (!enabled || typeof window === "undefined") return Promise.resolve();
  const line = text.trim();
  if (!line) return Promise.resolve();
  stopSpeaking();
  const seq = speakSeq;
  const spoken = pronounceForSpeech(line);

  return (async () => {
    try {
      const res = await fetch(`${BASE}/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: spoken }),
      });
      if (!res.ok) throw new Error(await res.text());
      if (seq !== speakSeq) return;
      const blob = await res.blob();
      if (seq !== speakSeq) return;
      objectUrl = URL.createObjectURL(blob);
      const audio = new Audio(objectUrl);
      currentAudio = audio;
      await new Promise<void>((resolve) => {
        const done = () => resolve();
        audio.addEventListener("ended", done, { once: true });
        audio.addEventListener("error", done, { once: true });
        void audio.play().catch(done);
      });
    } catch {
      if (seq !== speakSeq) return;
      await fallbackBrowserSpeak(spoken, seq);
    }
  })();
}

function fallbackBrowserSpeak(spoken: string, seq: number): Promise<void> {
  if (!window.speechSynthesis) return Promise.resolve();
  window.speechSynthesis.cancel();
  return new Promise((resolve) => {
    if (seq !== speakSeq) {
      resolve();
      return;
    }
    const utter = new SpeechSynthesisUtterance(spoken);
    utter.lang = "zh-CN";
    utter.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const zh =
      voices.find((v) => /zh-CN|zh_CN|Chinese/.test(`${v.lang} ${v.name}`)) ??
      voices.find((v) => v.lang.toLowerCase().startsWith("zh"));
    if (zh) utter.voice = zh;
    utter.onend = () => resolve();
    utter.onerror = () => resolve();
    window.speechSynthesis.speak(utter);
  });
}
