import { site } from "@/data/universe";
import { Workspace, heading, panel } from "./Workspace";

const releases = [
  {
    version: site.version,
    notes: [
      ["Visual Polish & Experience Refinement", "Coding profiles now show repository language distribution. The résumé card displays a full A4 preview, and semester scores sit directly above their bars."],
      ["Quantum Core", "Three elliptical paths surround a luminous nucleus. The solar system adapts to the card width and shows each technology once in the All filter."],
    ],
  },
  {
    version: "v2.0",
    notes: [
      ["New features", "Recruiter Mode, Mission Control, public GitHub activity and guided project tours."],
      ["Improvements", "JARVIS remembers follow-up questions. Technology details open project tabs, and the workspace remembers recent work and motion preferences."],
      ["Terminal", "Compare projects, match technologies, open system panels and reset saved preferences with confirmation."],
      ["Bug fixes", "Desktop card positions stay off mobile layouts. Fullscreen panels escape card transforms, and résumé downloads check for a valid PDF."],
    ],
  },
  {
    version: "v1.0",
    notes: [["Original workspace", "Draggable glass cards, the Technology Solar System, Quantum Core, JARVIS, Terminal and Command Palette."]],
  },
];

export function ReleaseHistory({ onClose }: { onClose: () => void }) {
  return (
    <Workspace title="Changelog" onClose={onClose}>
      <h1 className="text-3xl font-semibold text-white">Manoranjan OS release history</h1>
      <ol className="ml-2 space-y-6 border-l border-orange-400/30 pl-6">
        {releases.map(({ version, notes }, index) => (
          <li key={version} className={panel + " relative"}>
            <span className="absolute top-6 -left-[30px] size-2.5 rounded-full bg-orange-400 shadow-[0_0_16px_#f97316]" />
            <h2 className="mb-5 flex items-center gap-3 text-2xl font-semibold text-white">
              {version}
              {!index && <span className="rounded-full border border-orange-400/30 px-3 py-1 text-xs text-orange-200">Current release</span>}
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {notes.map(([title, description]) => (
                <div key={title}><h3 className={heading}>{title}</h3><p>{description}</p></div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </Workspace>
  );
}
