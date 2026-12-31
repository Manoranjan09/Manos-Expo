import { createPortal } from "react-dom";
import { useWorkspaceMotion } from "@/lib/workspaceMemory";
import { projectsFor, viewProject } from "@/lib/portfolioNavigation";
import { useCompactInteractions } from "@/hooks/use-mobile";
import { ModalPortal } from "./ModalPortal";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useMotionValue } from "framer-motion";
import { X, ExternalLink } from "lucide-react";
import {
  technologies,
  type Tech,
  type TechCategory,
} from "@/data/universe";

const CATEGORIES: ("All" | TechCategory)[] = [
  "All",
  "Frontend",
  "Backend",
  "AI",
  "Testing",
  "Database",
  "Cloud",
  "DevOps",
  "Tools",
];

// Keep category-specific entries in the filters, but show one planet per name in All.
const uniqueTech = technologies.filter((item, i) => technologies.findIndex(t => t.name === item.name) === i);
const planetLabel = (tech: Tech) => tech.name === "OpenAI" ? "OAI" : tech.short;
const orbitSize = (px: number) => (px / 360) * 100 + "cqw";

function QuantumCore({ active, burst }: { active: boolean; burst: boolean }) {
  return (
    <svg viewBox="-34 -34 68 68" className="pointer-events-none size-full" aria-hidden="true">
      <defs>
        <radialGradient id="core-light" cx="46%" cy="43%">
          <stop offset="0%" stopColor="white" />
          <stop offset="28%" stopColor="#fff9dc" />
          <stop offset="58%" stopColor="#ffca62" />
          <stop offset="88%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#c2410c" />
        </radialGradient>
        <radialGradient id="core-halo">
          <stop stopColor="#ffb236" stopOpacity=".85" />
          <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
        </radialGradient>
      </defs>
      {[15, 75, 135].map((angle, index) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <ellipse rx="30" ry="10.5" fill="none" stroke={index === 1 ? "#fbbf24" : "#ffb570"} strokeWidth=".9" opacity=".68" />
          <g transform={active ? undefined : "translate(30 0)"}>
            {active && <animateMotion path="M30 0 A30 10.5 0 1 1 -30 0 A30 10.5 0 1 1 30 0" dur={`${4 + index * 0.9}s`} begin={`-${index * 1.7}s`} repeatCount="indefinite" />}
            <circle r="4" fill="url(#core-halo)" />
            <circle r="1.55" fill="#fff4c9" />
          </g>
        </g>
      ))}
      <motion.g
        animate={{ scale: burst ? 1.22 : active ? [0.96, 1.06, 1, 0.96] : 1 }}
        transition={{ duration: active && !burst ? 3.6 : 0.2, repeat: active && !burst ? Infinity : 0, ease: "easeInOut" }}
      >
        <circle r="20" fill="url(#core-halo)" />
        <circle r="8.5" fill="url(#core-light)" />
      </motion.g>
    </svg>
  );
}

const RING_RADIUS: Record<Tech["ring"], number> = {
  inner: 62,
  middle: 108,
  outer: 155,
};

const RING_DURATION: Record<Tech["ring"], number> = {
  inner: 38,
  middle: 62,
  outer: 92,
};

const RING_REVERSE: Record<Tech["ring"], boolean> = {
  inner: false,
  middle: true,
  outer: false,
};

function Planet({
  tech,
  index,
  count,
  paused,
  dimmed,
  highlighted,
  onHover,
  onLeave,
  onClick,
}: {
  tech: Tech;
  index: number;
  count: number;
  paused: boolean;
  dimmed: boolean;
  highlighted: boolean;
  onHover: (t: Tech, pos: { x: number; y: number }) => void;
  onLeave: () => void;
  onClick: (t: Tech) => void;
}) {
  const radius = RING_RADIUS[tech.ring];
  const duration = RING_DURATION[tech.ring];
  const reverse = RING_REVERSE[tech.ring];
  const delay = -((index / Math.max(count, 1)) * duration);
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <div
      className="pointer-events-none absolute inset-0 grid place-items-center"
      style={{
        animation: `orb-spin ${duration}s linear infinite`,
        animationDirection: reverse ? "reverse" : "normal",
        animationDelay: `${delay}s`,
        animationPlayState: paused ? "paused" : "running",
      }}
    >
      <div style={{ transform: `translateX(${orbitSize(radius)})` }}>
        <div
          style={{
            animation: `orb-spin ${duration}s linear infinite`,
            animationDirection: reverse ? "normal" : "reverse",
            animationDelay: `${delay}s`,
            animationPlayState: paused ? "paused" : "running",
          }}
        >
          <motion.button
            ref={ref}
            onPointerEnter={() => {
              const r = ref.current?.getBoundingClientRect();

              if (r) {
                onHover(tech, {
                  x: r.left + r.width / 2,
                  y: r.top,
                });
              }
            }}
            onPointerLeave={onLeave}
            onClick={() => { onLeave(); onClick(tech); }}
            whileHover={{ scale: 1.2 }}
            animate={{
              opacity: dimmed ? 0.2 : 1,
              scale: highlighted ? 1.2 : 1,
            }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 22,
            }}
            className="pointer-events-auto relative grid size-[9cqw] place-items-center rounded-full border border-white/15 bg-white/5 text-[clamp(8px,3cqw,11px)] font-bold text-white backdrop-blur-md transition-colors hover:bg-white/15"
            style={{
              boxShadow: highlighted
                ? `0 0 24px ${tech.color}, 0 0 4px ${tech.color}`
                : `0 0 10px ${tech.color}55`,
            }}
            aria-label={tech.name}
          >
            <span
              className="absolute inset-0 rounded-full"
              style={{
                background: `radial-gradient(circle at 30% 30%, ${tech.color}55, transparent 70%)`,
              }}
            />

            <span className="relative">{planetLabel(tech)}</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export function StackOrbitCard() {
  const [filter, setFilter] = useState<"All" | TechCategory>("All");
  const compact = useCompactInteractions();
  const solarSystem = useRef<HTMLDivElement>(null);
  const visible = useInView(solarSystem);
  const reduced = useWorkspaceMotion();
  const active = visible && !reduced;
  const coreX = useMotionValue(0);
  const coreY = useMotionValue(0);

  const [hover, setHover] = useState<{
    tech: Tech;
    x: number;
    y: number;
  } | null>(null);

  const [selected, setSelected] = useState<Tech | null>(null);

  const destination = useRef<string | null>(null);
  const related = selected ? projectsFor(selected) : [];
  const [coreTaps, setCoreTaps] = useState(0);
  const [supernova, setSupernova] = useState(false);

  const shown = useMemo(
    () =>
      filter === "All" ? uniqueTech : technologies.filter(t => t.category === filter),
    [filter],
  );

  const byRing = useMemo(() => {
    const groups: Record<Tech["ring"], Tech[]> = {
      inner: [],
      middle: [],
      outer: [],
    };

    for (const tech of shown) {
      groups[tech.ring].push(tech);
    }

    return groups;
  }, [shown]);

  const stats = useMemo(() => {
    const by = (category: TechCategory) =>
      technologies.filter((tech) => tech.category === category).length;

    return [
      {
        label: "Total",
        value: uniqueTech.length,
      },
      {
        label: "AI",
        value: by("AI"),
      },
      {
        label: "Frontend",
        value: by("Frontend"),
      },
      {
        label: "Backend",
        value: by("Backend"),
      },
      {
        label: "Testing",
        value: by("Testing"),
      },
    ];
  }, []);

  const handleCoreTap = () => {
    const next = coreTaps + 1;

    setCoreTaps(next);

    if (next >= 5) {
      setSupernova(true);
      setCoreTaps(0);

      setTimeout(() => {
        setSupernova(false);
      }, 2600);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs uppercase tracking-[0.2em] text-white/40">
            Constellation
          </div>

          <div className="text-lg font-semibold text-white">
            Technology Solar System
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] leading-none text-white/70 backdrop-blur"
            >
              <span className="font-bold text-white">
                {stat.value}
              </span>{" "}
              <span className="text-white/50">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setFilter(category)}
            className={`rounded-full px-2.5 py-0.5 text-[11px] transition ${
              filter === category
                ? "bg-white text-black"
                : "border border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Solar system */}
      <div
        ref={solarSystem}
        className="@container relative mx-auto aspect-square w-full max-w-[360px]"
        onPointerMove={(event) => {
          if (!active || event.pointerType !== "mouse") return;
          const rect = event.currentTarget.getBoundingClientRect();
          coreX.set(((event.clientX - rect.left) / rect.width - 0.5) * 5.5);
          coreY.set(((event.clientY - rect.top) / rect.height - 0.5) * 5.5);
        }}
        onPointerLeave={() => {
          coreX.set(0);
          coreY.set(0);
        }}
      >
        {/* Orbit rings */}
        {(["inner", "middle", "outer"] as const).map((ring) => (
          <div
            key={ring}
            className="absolute left-1/2 top-1/2 rounded-full border border-white/5"
            style={{
              width: orbitSize(RING_RADIUS[ring] * 2),
              height: orbitSize(RING_RADIUS[ring] * 2),
              transform: "translate(-50%, -50%)",
            }}
          />
        ))}

        {/* Planets */}
        <motion.div
          animate={{ scale: supernova && active ? 1.02 : 1 }}
          transition={{
            type: "spring",
            stiffness: 120,
            damping: 14,
          }}
          className="absolute inset-0 overflow-clip"
        >
          {(["inner", "middle", "outer"] as const).map((ring) =>
            byRing[ring].map((tech, index) => (
              <Planet
                key={tech.name + index}
                tech={tech}
                index={index}
                count={byRing[ring].length}
                paused={
                  !active || hover?.tech.ring === ring || supernova
                }
                dimmed={
                  !!hover && hover.tech.name !== tech.name
                }
                highlighted={
                  hover?.tech.name === tech.name
                }
                onHover={(selectedTech, position) =>
                  setHover({
                    tech: selectedTech,
                    x: position.x,
                    y: position.y,
                  })
                }
                onLeave={() => setHover(null)}
                onClick={(selectedTech) =>
                  setSelected(selectedTech)
                }
              />
            )),
          )}
        </motion.div>


        {/* Quantum Core */}
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <motion.button
            type="button"
            onClick={handleCoreTap}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            style={{ x: coreX, y: coreY }}
            aria-label="Quantum Core — tap five times for a hidden effect"
            title="Quantum Core"
            className="pointer-events-auto relative size-[19cqw] rounded-full focus-visible:outline-2 focus-visible:outline-amber-200"
          >
            <QuantumCore active={active} burst={supernova && !reduced} />
          </motion.button>
        </div>

        {/* Supernova */}
        <AnimatePresence>
          {supernova && (
            <motion.div
              initial={{
                scale: 0,
                opacity: 0.9,
              }}
              animate={{
                scale: reduced ? 1 : 5,
                opacity: 0,
              }}
              exit={{
                opacity: 0,
              }}
              transition={{
                duration: 2.2,
                ease: "easeOut",
              }}
              className="pointer-events-none absolute left-1/2 top-1/2 size-[19cqw] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, oklch(0.9 0.2 55 / 0.7), oklch(0.7 0.2 30 / 0.2) 50%, transparent 70%)",
              }}
            />
          )}
        </AnimatePresence>
      </div>

      <div className="text-center text-[11px] leading-relaxed text-white/70">
        {compact ? "tap for details" : "hover to inspect · click for details"} · tap Quantum Core 5×
      </div>

      {/* Tooltip */}
      {createPortal(<AnimatePresence>
        {hover && (
          <motion.div
            initial={{
              opacity: 0,
              y: 6,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 6,
              scale: 0.96,
            }}
            transition={{
              duration: 0.15,
            }}
            style={{
              position: "fixed",
              left: Math.min(
                Math.max(hover.x - 110, 12),
                window.innerWidth - 232,
              ),
              top: Math.max(hover.y - 120, 12),
              zIndex: 130,
            }}
            className="pointer-events-none w-56 rounded-2xl border border-white/15 bg-black/80 p-3 text-white shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">
                {hover.tech.name}
              </div>

              <div className="text-[10px] tracking-widest text-white/50">
                {hover.tech.category}
              </div>
            </div>

            <div className="mt-1 text-[11px] text-amber-300">
              {"★".repeat(hover.tech.level)}
              <span className="text-white/100">
                {"★".repeat(5 - hover.tech.level)}
              </span>
            </div>

            <div className="mt-1 text-[11px] text-white/60">
              {hover.tech.years}
            </div>

            {projectsFor(hover.tech).length > 0 && (
              <div className="mt-2 text-[11px] text-white/70">
                Used in{" "}
                <span className="font-semibold text-white">
                  {projectsFor(hover.tech).length}
                </span>{" "}
                {projectsFor(hover.tech).length === 1
                  ? "project"
                  : "projects"}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>, document.body)}

      {/* Detail panel */}
      <AnimatePresence onExitComplete={() => {
        const id = destination.current;
        destination.current = null;
        if (id) requestAnimationFrame(() => viewProject(id));
      }}>
        {selected && (
          <ModalPortal label={selected.name} onClose={() => setSelected(null)}>
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[140] grid place-items-end bg-black/60 backdrop-blur-md sm:place-items-center"
          >
            <motion.div
              initial={{
                y: 60,
                opacity: 0,
                scale: 0.96,
              }}
              animate={{
                y: 0,
                opacity: 1,
                scale: 1,
              }}
              exit={{
                y: 60,
                opacity: 0,
                scale: 0.96,
              }}
              transition={{
                type: "spring",
                stiffness: 240,
                damping: 26,
              }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[95dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-neutral-950/95 p-6 text-white shadow-2xl sm:rounded-3xl"
            >
              <button
                aria-label="Close technology details"
                onClick={() => setSelected(null)}
                className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3">
                <div
                  className="grid h-14 w-14 place-items-center rounded-2xl border border-white/15 text-lg font-black"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${selected.color}66, transparent 70%)`,
                    boxShadow: `0 0 30px ${selected.color}55`,
                  }}
                >
                  {planetLabel(selected)}
                </div>

                <div className="min-w-0">
                  <div className="truncate text-xl font-bold">
                    {selected.name}
                  </div>

                  <div className="text-[11px] uppercase tracking-widest text-white/50">
                    {selected.category} · {selected.years}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="text-[10px] uppercase tracking-widest text-white/40">
                    Proficiency
                  </div>

                  <div className="mt-1 text-amber-300">
                    {"★".repeat(selected.level)}

                    <span className="text-white/120">
                      {"★".repeat(5 - selected.level)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="text-[10px] uppercase tracking-widest text-white/40">
                    Projects
                  </div>

                  <div className="mt-1 text-lg font-bold">
                    {related.length}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="text-[10px] uppercase tracking-widest text-white/40">
                  Why I use it
                </div>

                <p className="mt-1 text-sm text-white/80">
                  {selected.why}
                </p>
              </div>

              {!related.length && <p className="mt-4 text-sm text-white/60">No featured project is listed for this technology.</p>}
              {related.length > 0 && (
                <div className="mt-4">
                  <div className="text-[10px] uppercase tracking-widest text-white/40">
                    Powering these projects
                  </div>

                  <div className="mt-2 flex flex-col gap-1.5">
                    {related.map(project => (
                      <div key={project.id} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm">
                        <button
                          className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                          onClick={() => {
                            destination.current = project.id;
                            setSelected(null);
                            setHover(null);
                          }}
                        >
                          <span className="truncate font-medium text-white">{project.name}</span>
                          <span className="shrink-0 text-xs text-orange-200">View Project</span>
                        </button>
                        <a href={project.live} aria-label={`Open ${project.name} live`} target="_blank" rel="noreferrer" className="p-1 text-white/60 hover:text-orange-300">
                          <ExternalLink size={15} />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
          </ModalPortal>
        )}
      </AnimatePresence>
    </div>
  );
}