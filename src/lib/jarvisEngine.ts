import { achievements, certifications, codingProfiles, education, nowBuilding, profile, projects, technologies, type Tech } from "@/data/universe";
import { projectsFor } from "./portfolioNavigation";

type Project = typeof projects[number];
type Action = { label: string; href?: string; project?: string; event?: string; section?: "contact" | "recruiter" };
export type Message = { from: "user" | "ai"; text: string; actions?: Action[] };
export type Context = { project?: Project; tech?: Tech; pair?: Project[] };
const recruiter: Action = { label: "Recruiter Mode", section: "recruiter" };
const resume = { label: "View résumé", href: profile.links.resume };
const contact: Action = { label: "Contact", section: "contact" };
const view = (p: Project): Action => ({ label: p.name, project: p.id });
export const greeting: Message = {
  from: "ai", text: "I’m JARVIS. Tell me what interests you, or ask me to compare two projects.",
  actions: [recruiter, resume, contact],
};
const topics = ["Who is Manoranjan?", "Recommend AI projects", "Compare Gym OS and FitMind AI", "What’s he building?"];
export function prompts({ project, tech, pair }: Context) {
  if (pair) return ["Compare stacks", "Compare challenges", "Compare architecture", ...pair.map(p => p.name)];
  if (project) return ["Architecture?", "Biggest challenge?", "How was it solved?", "Lessons learned?", "Compare with " + projects.find(p => p !== project)?.name];
  if (tech) return ["Why use it?", "Which projects use it?", "How much experience?"];
  return topics;
}

const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const aliases: Record<string, string[]> = {
  "gym-os": ["gymos"], "fitmind-ai": ["fitmind", "fit mind"], "ssc-prep": ["ssc"],
  medora: ["medora"], lendflow: ["lendflow", "lend flow"],
};
const fields = [
  [/challenge|difficult|hardest|problem/, "challenges"],
  [/solv|solution|approach|how did/, "approach"],
  [/architect|design|how .*work/, "architecture"],
  [/lesson|learn/, "lessons"], [/future|improve|next step/, "future"],
  [/feature|function/, "features"], [/stack|technolog|built with|tools/, "stack"],
] as const;

export function reply(question: string, previous: Context = {}) {
  const q = normalize(question);
  const words = " " + q + " ";
  const has = (term: string) => words.includes(" " + normalize(term) + " ");
  const answer = (text: string, actions: Action[] = [], context = previous) =>
    ({ message: { from: "ai" as const, text, actions }, context });
  const named = projects.filter(p => [p.name, p.id, ...(aliases[p.id] ?? [])].some(has));
  const techs = technologies.filter(t => has(t.name) || has(t.name.replace(/[. ]/g, "")) ||
    (t.name === "PostgreSQL" && has("postgres")) || (t.name === "TailwindCSS" && has("tailwind")));
  const tech = techs[0];
  const field = fields.find(([pattern]) => pattern.test(q))?.[1];
  const describe = (p: Project) => {
    const value = field ? p[field] : p.tagline;
    return Array.isArray(value) ? value.join(", ") : value;
  };
  const compare = /compar|versus|\bvs\b|difference/.test(q);
  if (compare || named.length > 1 || (previous.pair && !named.length && field)) {
    const pair = named.length > 1 ? named : named.length ? [previous.project, ...named] : previous.pair;
    if (!pair || !pair[0] || pair[0] === pair[1]) {
      return answer("Which two projects should I compare? Try “Compare Gym OS and FitMind AI”.", [], named[0] ? { project: named[0] } : previous);
    }
    const both = [pair[0], pair[1]!];
    const shared = both[0].stack.filter(s => both[1].stack.includes(s));
    return answer(both.map(p => p.name + "\n" + describe(p)).join("\n\n") +
      (shared.length && !field ? "\n\nShared stack · " + shared.join(", ") : ""), both.map(view), { pair: both });
  }
  if (/recruit|hiring|availability/.test(q)) return answer(profile.role + "\n" + profile.status, [recruiter, resume, contact]);
  if (/resume|\bcv\b/.test(q)) return answer("Open the résumé or download a copy.", [resume, {label: "Download PDF", href: profile.links.resume}]);
  if (/contact|email|reach|hire|phone/.test(q)) return answer(profile.links.email + "\n" + profile.links.phone, [contact, {label: "Email", href: "mailto:" + profile.links.email}, recruiter]);
  if (/github|linkedin|leetcode/.test(q) && !named.length) {
    const href = has("linkedin") ? profile.links.linkedin : has("leetcode") ? codingProfiles.find(p => p.name === "LeetCode")?.href : profile.links.github;
    return answer("Here’s the profile.", [{label: "Open profile", href}]);
  }
  if (/terminal|matrix/.test(q)) return answer("Ready.", [has("matrix") ? {label:"Enter matrix", event:"ee:matrix"} : {label:"Open terminal", event:"terminal:open"}]);
  if (/education|college|cgpa|university/.test(q) && !named.length) return answer([education.university, education.degree, education.duration, "CGPA · " + education.cgpa].join("\n"));
  if (/certif/.test(q)) return answer(certifications.map(c => c.name + " · " + c.issuer).join("\n"), [recruiter]);
  if (/achieve|award/.test(q)) return answer(achievements.map(a => a.title + " · " + a.detail).join("\n"));
  if (/who is|about manoranjan|about yourself|introduce/.test(q) && !named.length) return answer(profile.name + "\n" + profile.bio, [recruiter, contact], {});
  if (/building|working on|current focus/.test(q) && !named.length) return answer(nowBuilding.map(n => n.note).join("\n"));
  const p = named[0] ?? previous.project;
  if (p && named.length && tech && !compare) {
    const listed = projectsFor(tech).includes(p);
    return answer(listed ? `${tech.name} is listed for ${p.name}.
${p.architecture}` :
      `The portfolio doesn’t list ${tech.name} for ${p.name}.`, [view(p)], { project:p });
  }
  if (p && (named.length || (!tech && (field || /\bit\b|more|demo|live|open project/.test(q))))) {
    return answer(p.name + "\n" + describe(p), [{label:"View Project", project:p.id}, {label:"Open live", href:p.live}], {project:p});
  }
  const focus = tech ?? previous.tech;
  if (focus && (tech || /why|experience|years|which projects|\bit\b/.test(q))) {
    const matches = projectsFor(focus).filter(project => techs.every(t => projectsFor(t).includes(project)));
    const names = [...new Set((tech ? techs : [focus]).map(t => t.name))].join(" + ");
    return answer(names + (techs.length > 1 ? "" : " · " + focus.years + "\n" + focus.why) +
      (matches.length ? "\n\nFeatured projects using " + names : "\nNo matching featured project is listed."), matches.map(view), { tech: focus });
  }
  const interests: [RegExp, string[]][] = [
    [/\brag\b|retrieval|exam/, ["ssc-prep"]], [/fitness|workout|gym/, ["fitmind-ai","gym-os"]],
    [/hospital|health|medical/, ["medora"]], [/finance|loan|payment/, ["lendflow"]],
    [/backend|database|billing/, ["gym-os","lendflow"]], [/frontend|dashboard/, ["medora","lendflow"]],
    [/\bai\b|llm|machine learning/, ["fitmind-ai","ssc-prep"]],
  ];
  const ids = interests.find(([pattern]) => pattern.test(q))?.[1];
  if (ids || /project|recommend|portfolio/.test(q)) {
    const list = ids ? projects.filter(item => ids.includes(item.id)) : projects;
    return answer(list.map(item => item.name + " · " + item.tagline).join("\n\n"), list.map(view),
      list.length === 1 ? { project: list[0] } : list.length === 2 ? { pair:list } : {});
  }
  if (/skill|stack|tech/.test(q)) return answer([...new Set(technologies.map(t => t.name))].join(" · "));
  return answer("I don’t have that detail in the portfolio. Ask about a project, technology or qualification.", [recruiter, contact]);
}
