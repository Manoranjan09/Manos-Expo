import { Activity, ArrowUpRight, BookMarked, CalendarDays, ChevronDown, GitCommitHorizontal } from "lucide-react";
import { profile, codingProfiles, technicalLabs } from "@/data/universe";
import { useGitHub } from "./GitHubProvider";

const date = (iso: string) => new Date(iso).toLocaleDateString(undefined, {
  month: "short", day: "numeric", year: "numeric",
});
const label = "text-[10px] font-medium uppercase tracking-[0.15em] text-white/60";
const shades = ["bg-orange-400", "bg-amber-300", "bg-orange-200", "bg-stone-400"];

export function StatsCard() {
  const { ref, data, loading, error, retry } = useGitHub();
  const sync = data && new Date(data.synced);
  return (
    <div ref={ref} className="grid min-w-0 gap-3 text-xs text-white/75">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <div>
          <div className={label}>Developer intelligence</div>
          <h2 className="text-lg font-semibold text-white">Coding profiles</h2>
        </div>
        <div role="status" className="flex items-center gap-1.5 rounded-full border border-white/10 px-2 py-1 text-[10px]">
          <span className={`size-1.5 rounded-full ${error || loading ? "bg-amber-400" : data ? "bg-emerald-400" : "bg-white/40"}`} />
          {loading ? "Syncing…" : error ? data ? "Cached" : "Offline" : data ? "Synced" : "GitHub"}
          {sync && <time dateTime={sync.toISOString()} title={sync.toLocaleString()}>{sync.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}</time>}
        </div>
      </div>
      {error && <p role="status" className="text-[11px] text-orange-200">{error} <button className="underline" onClick={retry}>Retry</button></p>}

      <div className="grid grid-cols-2 gap-1.5">
        {codingProfiles.map(p => (
          <a key={p.name} href={p.href} target={p.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
            title={p.sub} className="flex flex-wrap items-center justify-between gap-x-1 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5 hover:border-orange-400/40">
            <span className="text-[11px]">{p.name === "GitHub" ? "Public repos" : p.name}</span>
            <span className="font-semibold tabular-nums text-white">{p.name === "GitHub" ? data?.count ?? "—" : p.value}</span>
          </a>
        ))}
      </div>

      {data && (
        <>
          <section>
            <h3 className={label}>Top languages <span className="ml-1 font-normal normal-case tracking-normal">· {data.sample} repos</span></h3>
            {data.languages.map(([name, count], i) => (
              <div key={name} className="mt-1.5 grid grid-cols-[minmax(0,42%)_1fr_2ch] items-center gap-2 text-[11px]" title={`${name} · primary language in ${count} of ${data.sample} repositories`}>
                <span className="truncate">{name}</span>
                <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                  <div className={`h-full rounded-full ${shades[i]}`} style={{ width: `${100 * count / Math.max(1, data.sample)}%` }} />
                </div>
                <span className="text-right tabular-nums">{count}</span>
              </div>
            ))}
            {!data.languages.length && <p>No language data available.</p>}
          </section>
          <section>
            <h3 className={label}>Recently updated</h3>
            {data.recent.map(repo => (
              <a key={repo.name} className="mt-1.5 flex items-center gap-2 hover:text-orange-200" href={`${profile.links.github}/${repo.name}`} target="_blank" rel="noreferrer">
                <BookMarked className="shrink-0 text-orange-300" size={13} />
                <span className="truncate">{repo.name}</span>
                <time dateTime={repo.updated_at} className="ml-auto shrink-0 text-[10px] text-white/60">{date(repo.updated_at)}</time>
              </a>
            ))}
            {!data.recent.length && <p>No public repositories.</p>}
          </section>
          <details className="group/events rounded-xl border border-white/10 bg-white/[0.025] px-3">
            <summary className="flex cursor-pointer list-none items-center gap-2 py-2 text-white/90">
              <Activity size={14} className="text-orange-300" /> Recent public activity
              <ChevronDown size={14} className="ml-auto transition-transform group-open/events:rotate-180" />
            </summary>
            {data.events.map((event, i) => (
              <div key={i} className="flex items-center gap-2 border-t border-white/5 py-2 text-[11px]">
                <GitCommitHorizontal size={13} className="shrink-0 text-orange-300" />
                <span className="truncate">{event.type.replace(/Event$/, "").replace(/([a-z])([A-Z])/g, "$1 $2")} · {event.repo.name.split("/")[1]}</span>
                <time className="ml-auto shrink-0 text-[10px]" dateTime={event.created_at}>{date(event.created_at)}</time>
              </div>
            ))}
            {!data.events.length && <p className="pb-2">No recent public events.</p>}
          </details>
        </>
      )}
      <section>
        <h3 className={label}>Technical Labs</h3>
        {technicalLabs.map(lab => (
          <a key={lab.name} href={lab.href} target="_blank" rel="noreferrer" className="mt-1.5 flex items-center justify-between gap-2 border-l-2 border-orange-400/45 pl-2.5 hover:text-orange-200">
            <div className="min-w-0">
              <div className="font-medium">{lab.name}</div>
              <div className="text-[10px] text-white/60">{lab.note}</div>
            </div>
            <ArrowUpRight size={14} className="shrink-0" />
          </a>
        ))}
      </section>
      <a className="flex items-center gap-1.5 text-[11px] text-white/60 hover:text-orange-200" href={profile.links.github} target="_blank" rel="noreferrer">
        <CalendarDays size={13} /> Contribution calendar on GitHub <ArrowUpRight size={12} />
      </a>
    </div>
  );
}
