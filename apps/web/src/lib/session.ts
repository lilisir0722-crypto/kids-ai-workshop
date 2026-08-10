export type GuestSession = {
  token: string;
  child_id: number;
  display_name: string;
};

const KEY = "island_guest_session";

export function loadSession(): GuestSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as GuestSession;
    if (!data?.token || !data?.child_id || !data?.display_name) return null;
    return data;
  } catch {
    return null;
  }
}

export function saveSession(session: GuestSession): void {
  window.localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession(): void {
  window.localStorage.removeItem(KEY);
}
