import { ArrowUpRight, Layers3 } from "lucide-react";
import type { projects } from "@/data/universe";
import { action, heading, panel, primary, Workspace } from "./Workspace";

type Project = (typeof projects)[number];

export function MissionControl({ project, onClose }: { project: Project; onClose: () => void }) {
  const { name, logo, stack, live, github, architecture, features } = project;
  const components = architecture.replace(/\.$/, "").split(", ");
  const notes = [
    ["Engineering challenge", project.challenges],
    ["Engineering approach", project.approach],
    ["Lessons learned", project.lessons],
    ["Future improvements", project.future],
  ];

  return (
    <Workspace title="Mission Control" onClose={onClose}>
      <section className="flex flex-wrap items-center gap-5">
        <img src={logo} alt="" className="size-20 rounded-2xl border border-white/10 bg-black/40 object-contain sm:size-28" />
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{name}</h1>
          <p className="mt-2 max-w-2xl">{project.tagline}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {github && <a href={github} className={action} target="_blank" rel="noreferrer">Repository <ArrowUpRight size={14} /></a>}
          <a href={live} className={primary} target="_blank" rel="noreferrer">Open live project <ArrowUpRight size={14} /></a>
        </div>
      </section>
      <section className={panel}>
        <h2 className={heading}>Architecture</h2>
        <div className="mx-auto flex w-fit items-center gap-2 rounded-xl border border-orange-400/40 bg-orange-400/10 px-4 py-2 text-orange-200">
          <Layers3 size={16} />{name}
        </div>
        <div aria-hidden="true" className="h-5 w-1/2 border-t border-l border-orange-400/50 sm:mx-auto sm:w-px sm:border-t-0" />
        <ul className="flex flex-col gap-3 border-l border-orange-400/40 pl-4 sm:flex-row sm:border-t sm:border-l-0 sm:pt-4 sm:pl-0">
          {components.map(component => (
            <li key={component} className="relative flex flex-1 items-center justify-center rounded-xl border border-white/10 bg-black/30 p-3 text-center text-xs font-medium text-white/90 before:absolute before:right-full before:h-px before:w-4 before:bg-orange-400/40 sm:before:bottom-full sm:before:right-1/2 sm:before:h-4 sm:before:w-px">
              {component}
            </li>
          ))}
        </ul>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        <section className={panel}>
          <h2 className={heading}>Features</h2>
          <ul className="list-inside list-disc space-y-1 marker:text-orange-400">
            {features.map(feature => <li key={feature}>{feature}</li>)}
          </ul>
        </section>
        <section className={panel}>
          <h2 className={heading}>Technology stack</h2>
          <div className="flex flex-wrap gap-2">
            {stack.map(tech => <span className="rounded-lg border border-white/10 bg-black/30 px-3 py-1 text-xs text-white" key={tech}>{tech}</span>)}
          </div>
        </section>
        {notes.map(([title, body]) => (
          <section className={panel} key={title}>
            <h2 className={heading}>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
    </Workspace>
  );
}
