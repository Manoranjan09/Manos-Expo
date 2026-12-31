import { projects, technologies } from "@/data/universe";
import { projectsFor } from "./portfolioNavigation";
import { resetWorkspace } from "./workspaceMemory";

export const tours = {
  backend: [
    ["gym-os", "Trace the FastAPI contracts for memberships and billing."],
    ["lendflow", "Explore ledger views and decimal precision in repayments."],
    ["medora", "Review authentication and real-time updates across roles."],
  ],
  frontend: [
    ["medora", "Explore shared UI components across three dashboards."],
    ["gym-os", "Review the React interface and TanStack Query caching."],
    ["fitmind-ai", "Explore the Next.js App Router and real-time progress tracking."],
  ],
  ai: [
    ["fitmind-ai", "Explore the fitness planner and its use of structured state."],
    ["ssc-prep", "Follow the retrieval pipeline from embeddings to the vector store."],
  ],
} as const;
export type Tour = keyof typeof tours;
export type Panel = "recruiter" | "status" | "changelog" | "resume";
type Result = { text: string; panel?: Panel; tour?: Tour };
const ids = projects.map(p => p.id).join(", ");
const normalize = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const stack = [...new Set([...technologies.map(t => t.name), ...projects.flatMap(p => p.stack)])];
function matching(term: string) {
  const key = normalize(term);
  const tech = technologies.find(t => normalize(t.name) === key);
  if (tech) return projectsFor(tech);
  if (stack.some(s => normalize(s) === key)) return projects.filter(p => p.stack.some(s => normalize(s) === key));
}

export function workflow(input: string): Result | undefined {
  const [cmd, ...args] = input.toLowerCase().trim().split(/\s+/);
  if (cmd === "compare") {
    const [a,b] = args.map(id => projects.find(p => p.id === id));
    if (!a || !b || a === b || args.length !== 2) return { text: "Choose two different project IDs. Try compare gym-os fitmind-ai\n" + ids };
    const shared = a.stack.filter(s => b.stack.some(t => normalize(s) === normalize(t)));
    const detail = [a,b].map(p => [p.name, p.tagline, "Stack · " + p.stack.join(", "), "Challenge · " + p.challenges].join("\n"));
    return { text: detail.join("\n\n") + "\n\nShared stack · " + (shared.join(", ") || "None listed") };
  }
  if (cmd === "match") {
    if (!args.length) return {text: "Try match react fastapi. Use next.js or tailwindcss for multiword names."};
    const sets = args.map(matching);
    const invalid = args.filter((_, i) => !sets[i]);
    if (invalid.length) return {text: "Unknown technology · " + invalid.join(", ") + "\nAvailable · " + stack.join(", ")};
    const matches = projects.filter(p => sets.every(set => set?.includes(p)));
    return {text: matches.map(p => p.id + " · " + p.name).join("\n") || "No featured project uses all of these. Try fewer technologies."};
  }
  if (cmd === "tour") {
    const tour = args[0];
    if (args.length !== 1 || !(tour === "backend" || tour === "frontend" || tour === "ai")) return {text:"Try tour backend, tour frontend or tour ai."};
    return {text: "Starting " + tour + " tour…", tour};
  }
  if (cmd === "reset") return {text: args.join(" ") === "workspace" ? resetWorkspace() : "Use reset workspace to review and confirm."};
  if (cmd === "resume" || cmd === "recruiter" || cmd === "status" || cmd === "changelog") {
    return args.length ? {text:"Try " + cmd + " without arguments."} : {text:"Opening " + cmd + "…", panel:cmd};
  }
}
