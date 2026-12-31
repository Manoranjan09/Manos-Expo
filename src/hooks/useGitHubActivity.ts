import { useEffect, useState } from "react";

const endpoint = "https://api.github.com/users/Manoranjan09";
const cacheKey = "manoranjan09:github:v1";
const lifetime = 30 * 60_000;

type Repo = { name: string; updated_at: string; language: string | null };
type Activity = { type: string; repo: { name: string }; created_at: string };
type Snapshot = {
  synced: number;
  count: number;
  recent: Repo[];
  languages: [string, number][];
  sample: number;
  events: Activity[];
};

function cached(): Snapshot | null {
  try {
    const data = JSON.parse(localStorage.getItem(cacheKey) || "null");
    return data && Number.isFinite(data.synced) && Array.isArray(data.recent)
      && Array.isArray(data.languages) && Array.isArray(data.events) ? data : null;
  } catch { return null; }
}

let pending: Promise<Snapshot> | undefined;
let retryAfter = 0;

async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(endpoint + path, { signal });
  if (response.status === 429 || response.status === 403) {
    const reset = Number(response.headers.get("x-ratelimit-reset")) * 1000;
    const delay = Number(response.headers.get("retry-after")) * 1000;
    retryAfter = Math.max(Date.now() + (delay || 60000), reset);
  }
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

async function load(): Promise<Snapshot> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  try {
    const [user, repos, events] = await Promise.all([
      get<{ public_repos: number }>("", controller.signal),
      get<Repo[]>("/repos?sort=updated&per_page=100", controller.signal),
      get<Activity[]>("/events/public?per_page=10", controller.signal),
    ]);
    const counts = new Map<string, number>();
    for (const { language } of repos) {
      if (language) counts.set(language, (counts.get(language) ?? 0) + 1);
    }
    const data = {
      synced: Date.now(),
      count: user.public_repos,
      recent: repos.slice(0, 3).map(({ name, updated_at, language }) => ({ name, updated_at, language })),
      languages: [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4),
      sample: repos.length,
      events: events.slice(0, 3).map(({ type, repo, created_at }) => ({ type, repo: { name: repo.name }, created_at })),
    };
    try { localStorage.setItem(cacheKey, JSON.stringify(data)); } catch { /* Storage is optional. */ }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

export function useGitHubActivity(visible: boolean) {
  const [data, setData] = useState(cached);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    let current = true;
    let timer = 0;
    const refresh = () => {
      if (document.hidden) return;
      clearTimeout(timer);
      const saved = cached();
      if (saved && saved.synced > (data?.synced ?? 0)) {
        setLoading(false);
        setError("");
        setData(saved);
        return;
      }
      const remaining = (data?.synced ?? 0) + lifetime - Date.now();
      if (remaining > 0) {
        timer = window.setTimeout(refresh, remaining);
        return;
      }
      if (retryAfter > Date.now()) {
        setLoading(false);
        setError("GitHub access limited until " + new Date(retryAfter).toLocaleTimeString());
        timer = window.setTimeout(refresh, retryAfter - Date.now());
        return;
      }
      setLoading(true);
      setError("");
      pending ??= load().finally(() => { pending = undefined; });
      pending.then(result => {
        if (current) setData(result);
      }).catch(() => {
        if (!current) return;
        if (retryAfter > Date.now()) refresh();
        else setError("GitHub unavailable. Check your connection or retry.");
      }).finally(() => { if (current) setLoading(false); });
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      current = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [visible, attempt, data]);

  return { data, loading, error, retry: () => setAttempt(n => n + 1) };
}
