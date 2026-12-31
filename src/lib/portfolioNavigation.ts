import { reducedMotion } from "./workspaceMemory";
import type { Tour } from "./terminalWorkflows";
import { projects, type Tech } from "@/data/universe";

export function projectsFor(tech: Tech) {
  const key = (name: string) => name.toLowerCase().replace(/\s/g, "");
  return projects.filter(p => tech.projects.includes(p.id) ||
    p.stack.some(name => key(name) === key(tech.name)));
}

export function viewProject(id: string, options: { mission?: boolean; tour?: Tour } = {}) {
  window.dispatchEvent(new CustomEvent("portfolio:project", { detail: { id, ...options } }));
}

export function focusSection(id: string, target?: HTMLElement | null) {
  const section = document.getElementById(id);
  if (!section) return;
  (target ?? section.querySelector<HTMLElement>("a,button"))?.focus({ preventScroll: true });
  section.scrollIntoView({
    behavior: reducedMotion() ? "instant" : "smooth",
    block: "start",
  });
}
