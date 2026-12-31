import { reducedMotion } from "@/lib/workspaceMemory";
import { useEffect, useState } from "react";

const key = "manoranjan:booted";
const stages = ["Initializing workspace...", "Loading project modules...", "Synchronizing JARVIS...", "SYSTEM ONLINE"];

export function BootSequence() {
  const [visible, setVisible] = useState(() => {
    if (reducedMotion()) return false;
    try { return !sessionStorage.getItem(key); } catch { return false; }
  });

  useEffect(() => {
    try { sessionStorage.setItem(key, "1"); } catch { return; }
    if (!visible) return;
    const skip = () => setVisible(false);
    const timer = window.setTimeout(skip, 1400);
    window.addEventListener("keydown", skip, { capture: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", skip, true);
    };
  }, [visible]);

  if (!visible) return null;
  return (
    <div className="os-boot fixed inset-0 z-[9000] grid place-items-center bg-[#0a0a0b] bg-[radial-gradient(ellipse_at_center,rgba(249,115,22,0.11),transparent_65%)] text-white">
      <div className="w-fit">
        <div className="text-xl font-semibold tracking-[0.18em] sm:text-3xl">MANORANJAN OS</div>
        <div className="mt-2 text-xs tracking-widest text-orange-200">Personal Digital Universe</div>
        <div className="mt-7 space-y-1 border-l border-orange-400/40 pl-4 font-mono text-xs text-white/65">
          {stages.map((line, i) => (
            <div key={line} className="boot-line last:pt-3 last:tracking-widest last:text-orange-300" style={{animationDelay: i * 220 + "ms"}}>{line}</div>
          ))}
        </div>
      </div>
      <button onClick={() => setVisible(false)} className="absolute right-6 bottom-6 rounded-full border border-white/20 px-4 py-2 text-xs hover:border-orange-300">Skip</button>
    </div>
  );
}
