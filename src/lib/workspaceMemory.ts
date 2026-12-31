import { useSyncExternalStore } from "react";
import { projects } from "@/data/universe";

const key = "manoranjan:workspace:v1";
const media = matchMedia("(prefers-reduced-motion: reduce)");
const valid = (id: unknown): id is string => projects.some(p => p.id === id);
type Memory = {
  recent: string[];
  mission?: string;
  resumeMission: boolean;
  reduce: boolean;
  expanded: boolean;
};

function read(): Memory {
  const empty = { recent: [], resumeMission: false, reduce: false, expanded: false };
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "null");
    if (!raw || typeof raw !== "object") return empty;
    const recent = Array.isArray(raw.recent) ? [...new Set<string>(raw.recent.filter(valid))].slice(0, 3) : [];
    return {
      recent,
      mission: valid(raw.mission) ? raw.mission : undefined,
      resumeMission: raw.resumeMission === true && valid(raw.mission) && raw.mission === recent[0],
      reduce: raw.reduce === true,
      expanded: raw.expanded === true,
    };
  } catch { return empty; }
}

export const returning = read();
let memory = returning;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function useWorkspace() {
  return useSyncExternalStore(subscribe, () => memory);
}
export function updateWorkspace(changes: Partial<Memory>) {
  memory = { ...memory, ...changes };
  try { localStorage.setItem(key, JSON.stringify(memory)); } catch { /* In-memory only. */ }
  listeners.forEach(listener => listener());
}
export function rememberProject(id: string, mission = false) {
  if (!valid(id)) return;
  updateWorkspace({
    recent: [id, ...memory.recent.filter(prev => prev !== id)].slice(0, 3),
    mission: mission ? id : memory.mission,
    resumeMission: mission,
  });
}
export function reducedMotion() {
  return memory.reduce || media.matches;
}
function subscribeMotion(listener: () => void) {
  const unsubscribe = subscribe(listener);
  media.addEventListener("change", listener);
  return () => {
    unsubscribe();
    media.removeEventListener("change", listener);
  };
}
export function useWorkspaceMotion() {
  return useSyncExternalStore(subscribeMotion, reducedMotion);
}

export function resetWorkspace(layoutOnly = false) {
  if (!window.confirm(layoutOnly ? "Reset all saved card positions?" :
    "Reset saved card positions, project history and workspace preferences on this device?")) return "Reset cancelled.";
  try {
    if (!layoutOnly) localStorage.removeItem(key);
    document.querySelectorAll<HTMLElement>(".glass[id]").forEach(card => localStorage.removeItem("card:" + card.id));
    location.reload();
    return "Workspace reset.";
  } catch {
    const error = "Could not reset the workspace. Browser storage is unavailable.";
    window.alert(error);
    return error;
  }
}
