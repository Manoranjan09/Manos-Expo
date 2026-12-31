import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, X } from "lucide-react";
import { greeting, prompts, reply, type Context, type Message } from "@/lib/jarvisEngine";
import { focusSection, viewProject } from "@/lib/portfolioNavigation";
import { useCompactInteractions } from "@/hooks/use-mobile";
import { JarvisLabel } from "./JarvisLabel";

export function AssistantOrb({ onRecruiter }: { onRecruiter: () => void }) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
const [thinking, setThinking] = useState(false);
const isMobile = useCompactInteractions();
const [bootText, setBootText] = useState("");
const [bootDone, setBootDone] = useState(false);
useEffect(() => {
  if (!isMobile) return;

  const text = "JARVIS";

  let index = 0;
  let done = 0;

  const timer = setInterval(() => {
    if (document.querySelector(".os-boot")) return;
    index++;

    setBootText(text.slice(0, index));

    if (index === text.length) {
      clearInterval(timer);

      done = window.setTimeout(() => {
        setBootDone(true);
      }, 300);
    }
  }, 120);

  return () => { clearInterval(timer); clearTimeout(done); };
}, [isMobile]);

  const [msgs, setMsgs] = useState<Message[]>([greeting]);
  const [context, setContext] = useState<Context>({});
  const [q, setQ] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const log = end.current?.parentElement;
    if (log) log.scrollTop = log.scrollHeight;
  }, [msgs, open]);

  function reset() {
    clearTimeout(timer.current);
    setContext({});
    setMsgs([greeting]);
    setThinking(false);
    setQ("");
  }

  function send(text: string) {
    if (!text.trim() || thinking) return;
    if (/^(reset|clear)$/i.test(text.trim())) return reset();
    setMsgs(m => [...m, { from: "user", text }]);
    setQ("");
    setThinking(true);
    timer.current = window.setTimeout(() => {
      const result = reply(text, context);
      setContext(result.context);
      setMsgs(m => [...m, result.message]);
      setThinking(false);
    }, 360);
  }

  return (
    <>
     <motion.button
    onMouseEnter={() => setHovered(true)}
    onMouseLeave={() => setHovered(false)}
  onClick={() => setOpen((o) => !o)}
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  aria-label="Open Assistant"
  className="fixed bottom-6 right-6 z-[85] flex h-20 w-20 items-center justify-center rounded-full"
>
  
  {/* Glow */}
  <div className="absolute inset-0 rounded-full bg-orange-500/20 blur-2xl" />

{/* Heavy Rings - Desktop OR Mobile when chat is open */}
{(!isMobile || open) && (
  <>
    {/* OUTER SEGMENT */}
    <motion.div
      animate={{ rotate: 360 }}
      transition={{
        repeat: Infinity,
        duration: 18,
        ease: "linear",
      }}
      className="absolute h-20 w-20 rounded-full"
      style={{
        background:
          "conic-gradient(from 0deg,#f97316 0deg,#f97316 45deg,transparent 45deg 90deg,#fb923c 90deg 140deg,transparent 140deg 210deg,#f97316 210deg 260deg,transparent 260deg 360deg)",
        WebkitMask:
          "radial-gradient(circle,transparent 63%,black 64%)",
        mask:
          "radial-gradient(circle,transparent 63%,black 64%)",
      }}
    />

    {/* SECOND RING */}
    <motion.div
      animate={{ rotate: -360 }}
      transition={{
        repeat: Infinity,
        duration: 9,
        ease: "linear",
      }}
      className="absolute h-16 w-16 rounded-full"
      style={{
        background:
          "conic-gradient(#fb923c 0deg,#fb923c 25deg,transparent 25deg 70deg,#f97316 70deg 120deg,transparent 120deg 360deg)",
        WebkitMask:
          "radial-gradient(circle,transparent 70%,black 71%)",
        mask:
          "radial-gradient(circle,transparent 70%,black 71%)",
      }}
    />

    {/* Scanner Ring */}
    <motion.div
      animate={{ rotate: 360 }}
      transition={{
        repeat: Infinity,
        duration: 3,
        ease: "linear",
      }}
      className="absolute h-12 w-12 rounded-full border border-orange-400/40"
    >
      <div className="absolute left-1/2 top-0 h-2 w-[2px] -translate-x-1/2 bg-orange-300 shadow-[0_0_10px_#fb923c]" />
    </motion.div>

    {/* Orbit Dot */}
    <motion.div
      animate={{ rotate: -360 }}
      transition={{
        repeat: Infinity,
        duration: 5,
        ease: "linear",
      }}
      className="absolute h-14 w-14"
    >
      <div className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-orange-300 shadow-[0_0_12px_#fb923c]" />
    </motion.div>
  </>
)}
{/* Mobile Boot Label */}
{isMobile && (
  <div className="absolute left-1/2 top-full -translate-x-1/2 -translate-y-1">
    <div className="whitespace-nowrap font-mono text-[9px] font-semibold tracking-[0.15em] text-orange-300">
      
      {bootText}
      {!bootDone && (
        <span className="animate-pulse text-orange-400">▌</span>
      )}
    </div>
  </div>
)}
{/* Pulse Ring - Always visible */}
<motion.div
  animate={{
    scale: [1, 1.25, 1],
    opacity: [0.35, 0, 0.35],
  }}
  transition={{
    repeat: Infinity,
    duration: isMobile && !open ? 3.5 : 2,
    ease: "easeInOut",
  }}
  className="absolute h-8 w-8 rounded-full border border-orange-400"
/>

{/* Core - Always visible */}
<motion.div
  animate={{
    scale: [1, 1.1, 1],
    boxShadow: [
      "0 0 10px #f97316",
      "0 0 22px #fb923c",
      "0 0 10px #f97316",
    ],
  }}
  transition={{
    repeat: Infinity,
    duration: isMobile && !open ? 3 : 1.6,
    ease: "easeInOut",
  }}
  className="relative h-5 w-5 rounded-full bg-gradient-to-br from-orange-300 to-orange-600"
/>

</motion.button>
{!isMobile && (
  <JarvisLabel
    hovered={hovered}
    open={open}
    thinking={thinking}
  />
)}
      <AnimatePresence>
        {open && (
          <motion.div
            onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="glass-strong fixed bottom-24 right-[4vw] sm:right-6 z-[86] flex h-[min(70dvh,560px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-2xl border border-white/10"
          >
            <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 animate-pulse rounded-full bg-orange-400 shadow-[0_0_10px_oklch(0.78_0.18_55)]" />
                <div>
                  <div className="text-sm font-semibold text-white">JARVIS · Assistant</div>
                  <div className="text-[10px] text-white/50">Local portfolio guide</div>
                </div>
              </div>
              <button onClick={reset} className="ml-auto mr-4 text-xs text-orange-200">Reset</button>
              <button aria-label="Close assistant" onClick={() => setOpen(false)} className="text-white/50 hover:text-white"><X className="h-4 w-4" /></button>
            </div>
            <div role="log" aria-label="Conversation" className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[86%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-[13px] leading-relaxed ${
                    m.from === "user" ? "bg-white text-black" : "border border-white/10 bg-white/[0.04] text-white/85"
                  }`}>
                    {m.text}
                    {m.actions && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.actions.map(a => a.href ? (
                          <a key={a.label} href={a.href} download={a.label === "Download PDF"} target={a.href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" className="rounded-full border border-orange-400/40 bg-orange-400/10 px-2.5 py-0.5 text-[11px] text-orange-200 hover:bg-orange-400/20">{a.label}</a>
                        ) : (
                          <button key={a.label} onClick={() => {
                            setOpen(false);
                            if (a.project) viewProject(a.project);
                            if (a.section === "contact") focusSection("contact");
                            if (a.section === "recruiter") onRecruiter();
                            if (a.event) window.dispatchEvent(new CustomEvent(a.event));
                          }} className="rounded-full border border-orange-400/40 bg-orange-400/10 px-2.5 py-0.5 text-[11px] text-orange-200 hover:bg-orange-400/20">{a.label}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {thinking && <div role="status" className="animate-pulse px-2 text-xs text-orange-200">JARVIS is typing ···</div>}
              <div ref={end} />
            </div>
            <div className="border-t border-white/5 px-3 py-2">
              <div className="mb-2 flex flex-wrap gap-1">
                {prompts(context).map(s => (
                  <button disabled={thinking} key={s} onClick={() => send(s)} className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-white/60 hover:bg-white/10 hover:text-white">{s}</button>
                ))}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); send(q); }} className="flex items-center gap-2">
                <input aria-label="Message JARVIS" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about a project…" className="flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-[13px] text-white outline-none placeholder:text-white/30 focus:border-orange-400/40" />
                <button aria-label="Send message" disabled={thinking} className="grid h-9 w-9 place-items-center rounded-xl bg-white text-black hover:bg-white/90"><Send className="h-4 w-4" /></button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
