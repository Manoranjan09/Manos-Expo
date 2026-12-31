import { resetWorkspace, updateWorkspace, useWorkspace, useWorkspaceMotion } from "@/lib/workspaceMemory";
import { X } from "lucide-react";
import { nowBuilding, profile, projects, site } from "@/data/universe";
import { useGitHub } from "./GitHubProvider";
import { ModalPortal } from "./ModalPortal";
import { focusSection, viewProject } from "@/lib/portfolioNavigation";

export function StatusCenter({ time, close, onRecruiter }: {
  time: string; close: () => void; onRecruiter: () => void;
}) {
  const memory = useWorkspace();
  const reduced = useWorkspaceMotion();
  const { data, loading, error } = useGitHub();
  const sync = [loading && "Syncing…", error, data && "Last sync " + new Date(data.synced).toLocaleString()]
    .filter(Boolean).join(" · ") || "Syncs when Coding profiles comes into view";
  return (
    <ModalPortal label="System status" onClose={close}>
      <div className="fixed inset-0 z-[200] overflow-y-auto bg-black/60 p-4 backdrop-blur-sm" onClick={e => { if (e.target === e.currentTarget) close(); }}>
        <section className="mx-auto mt-6 max-w-md rounded-3xl border border-white/15 bg-[#121213] bg-gradient-to-br from-orange-400/10 to-transparent p-5 text-sm text-white/80 shadow-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">System status · {site.version}</h2>
            <button aria-label="Close system status" onClick={close} className="p-2"><X size={18} /></button>
          </div>
          <p className="my-3 text-emerald-300">{profile.status}</p>
          <h3 className="mb-2 text-xs uppercase tracking-widest text-orange-300">Current focus</h3>
          <ul className="space-y-1 text-xs">{nowBuilding.map(item => <li key={item.name}>{item.note}</li>)}</ul>
          <dl className="my-4 divide-y divide-white/10 border-y border-white/10 text-xs">
            {[
              ["Local time", time + " · " + Intl.DateTimeFormat().resolvedOptions().timeZone],
              ["GitHub", sync],
              
            ].map(([key, value]) => (
              <div key={key} className="flex justify-between gap-4 py-3"><dt className="shrink-0 text-white/60">{key}</dt><dd className="text-right">{value}</dd></div>
            ))}
            <div className="flex items-center justify-between gap-2 py-3">
              <label htmlFor="motion-choice">Motion · {reduced ? "Reduced" : "Full"}</label>
              <select id="motion-choice" className="rounded-lg border border-white/15 bg-neutral-900 p-2" value={memory.reduce ? "reduce" : "system"}
                onChange={event => updateWorkspace({ reduce: event.target.value === "reduce" })}>
                <option value="system">Use device setting</option>
                <option value="reduce">Reduce motion</option>
              </select>
            </div>
          </dl>
          {!!memory.recent.length && (
            <div className="mb-4 space-y-2 text-xs">
              <h3 className="uppercase tracking-widest text-orange-300">Recently viewed</h3>
              {memory.recent.map(id => (
                <button key={id} className="block hover:text-orange-200" onClick={() => {
                  close();
                  requestAnimationFrame(() => viewProject(id));
                }}>{projects.find(p => p.id === id)?.name} →</button>
              ))}
              {memory.mission && <button className="text-orange-200" onClick={() => {
                const id = memory.mission;
                close();
                if (id) requestAnimationFrame(() => viewProject(id, {mission:true}));
              }}>Mission Control · {projects.find(p => p.id === memory.mission)?.name} →</button>}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button className="rounded-full border border-orange-300/30 bg-orange-400/10 px-4 py-2 text-orange-200" onClick={() => { close(); requestAnimationFrame(onRecruiter); }}>Recruiter Mode</button>
            <button className="rounded-full border border-white/15 px-4 py-2" onClick={() => { close(); requestAnimationFrame(() => focusSection("contact")); }}>Contact</button>
          </div>
          <button className="mt-4 text-xs text-white/60 hover:text-white" onClick={() => resetWorkspace()}>Reset workspace and preferences</button>
        </section>
      </div>
    </ModalPortal>
  );
}
