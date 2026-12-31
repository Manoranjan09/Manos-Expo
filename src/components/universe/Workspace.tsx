import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { ModalPortal } from "./ModalPortal";

export const action = "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition-colors hover:border-orange-400/60 hover:bg-orange-400/10";
export const primary = action + " !border-orange-400/40 !bg-orange-400/10 !text-orange-200";
export const panel = "min-w-0 rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5";
export const heading = "mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-orange-300";

export function Workspace({ title, onClose, children }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <ModalPortal label={title} onClose={onClose}>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-[300] flex flex-col bg-[#0b0b0c] bg-[radial-gradient(ellipse_at_top_left,rgba(249,115,22,0.12),transparent_56%)] text-sm leading-relaxed text-white/75 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-orange-300"
      >
        <header className="border-b border-white/10 bg-black/25">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-8">
            <span className="size-2 rounded-full bg-orange-400 shadow-[0_0_14px_#f97316]" />
            <span className="hidden text-xs text-white/60 sm:inline">Manoranjan OS /</span>
            <span className="font-medium text-white">{title}</span>
            <button className={action + " ml-auto"} onClick={onClose} aria-label={`Close ${title}`}>
              <span className="hidden sm:inline">Close</span><X size={16} />
            </button>
          </div>
        </header>
        <div tabIndex={0} role="region" aria-label={title} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto grid max-w-6xl gap-5 px-4 py-6 sm:px-8 sm:py-10">{children}</div>
        </div>
      </motion.div>
    </ModalPortal>
  );
}
