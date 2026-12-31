import type { Panel } from "@/lib/terminalWorkflows";
import { resetWorkspace } from "@/lib/workspaceMemory";
import { StatusCenter } from "./StatusCenter";
import { useEffect, useState } from "react";
import { commandShortcut, useCompactInteractions } from "@/hooks/use-mobile";
import { site } from "@/data/universe";

export function TopBar({ status, onPanel, close }: {
  status: boolean; onPanel: (panel: Panel) => void; close: () => void;
}) {
  const onRecruiter = () => onPanel("recruiter");
  const compact = useCompactInteractions();
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      );
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="sticky top-0 z-40 mx-auto flex w-full max-w-[1400px] items-center justify-between px-4 pt-4">
      {status && <StatusCenter time={time} close={close} onRecruiter={onRecruiter} />}
      <div className="glass flex items-center gap-2 rounded-full px-3 text-xs text-white/70">
      <button aria-label="Open system status" aria-expanded={status} aria-haspopup="dialog" title="System status" onClick={() => onPanel("status")} className="flex items-center gap-2 py-1.5">
        <span className="h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_10px_oklch(0.78_0.18_55)]" />
        <span className="font-medium text-white">{site.name}</span>
        <span className="hidden text-white/30 lg:inline">· {site.subtitle}</span>
      </button>
      <button aria-label="Open changelog" title="Release history" className="py-1.5 text-white/60 hover:text-orange-300" onClick={() => onPanel("changelog")}>{site.version}</button>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={onRecruiter} className="rounded-full border border-orange-400/30 bg-orange-400/10 px-3 py-1.5 text-xs text-orange-200 hover:bg-orange-400/20">
          Recruiter<span className="hidden sm:inline"> Mode</span>
        </button>
        {!compact && <>
        <button
          onClick={() => resetWorkspace(true)}
          className="glass rounded-full px-3 py-1.5 text-xs text-white/60 hover:text-white"
        >
          Reset layout
        </button>
        <div className="glass rounded-full px-3 py-1.5 text-xs text-white/60">{commandShortcut} · Command</div>
        </>}
        <div className="glass hidden rounded-full px-3 py-1.5 font-mono sm:block text-xs text-white/70">{time}</div>
      </div>
    </header>
  );
}
