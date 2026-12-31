import { ModalPortal } from "./ModalPortal";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  Download,
  Expand,
  X,
  Printer,
  ExternalLink,
  Share2,
} from "lucide-react";
import resume from "@/assets/resume.pdf";
import preview from "@/assets/resume-preview.png";
import { profile } from "@/data/universe";

const META = {
  name: profile.name,
  filename: "Manoranjan_Kumar_Resume.pdf",
  details: "PDF · A4 · 1 page",
};
export function ResumeCard({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const url = resume;


  const download = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Résumé unavailable");
      const blob = await res.blob();
      if (!(await blob.slice(0, 5).text()).startsWith("%PDF-")) {
        throw new Error("Invalid PDF");
      }
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = META.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 1000);
    } catch {
      window.open(url, "_blank");
    }
  };

  return (
    <>
      <div className="@container flex min-w-0 flex-col gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-white/60">Document</div>
          <h2 className="text-lg font-semibold text-white">Latest Resume</h2>
        </div>
        <motion.button
          layoutId="resume-preview" transition={{ layout: { duration: 0.2 } }}
          aria-label="Open résumé in fullscreen"
          onClick={() => setOpen(true)}
          className="group/resume relative mx-auto aspect-[210/297] w-full max-w-[21rem] overflow-hidden rounded-md bg-white shadow-[0_8px_22px_rgba(0,0,0,0.32)] focus-visible:outline-2 focus-visible:outline-orange-300"
        >
          <img src={preview} width="595" height="842" loading="lazy" alt="Manoranjan Kumar résumé preview" className="h-full w-full object-contain" />
          <span className="absolute right-2 bottom-2 rounded-lg bg-black/75 p-2 text-white opacity-0 transition-opacity group-hover/resume:opacity-100 group-focus-visible/resume:opacity-100">
            <Expand size={15} />
          </span>
        </motion.button>
        <div className="flex items-center justify-center gap-2 text-[11px] text-white/65">
          <FileText size={13} className="text-orange-300" />{META.details}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium @min-[224px]:gap-2 @min-[224px]:text-xs">
          <button className="flex flex-auto items-center justify-center gap-1.5 rounded-full bg-orange-400 px-1.5 py-2.5 text-black hover:bg-orange-300" onClick={download}>
            <Download size={14} /> Download Resume
          </button>
          <button onClick={() => setOpen(true)} className="flex flex-auto items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-1.5 py-2.5 text-white hover:bg-white/10">
            <Expand size={13} /> Open
          </button>
        </div>
      </div>

      <FullscreenViewer open={open} onClose={() => setOpen(false)} url={url} onDownload={download} />
    </>
  );
}

function FullscreenViewer({
  open,
  onClose,
  url,
  onDownload,
}: {
  open: boolean;
  onClose: () => void;
  url: string;
  onDownload: () => void;
}) {
  const share = async () => {
    const shareData = { title: "Manoranjan Kumar — Resume", url: url };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(shareData.url);
      }
    } catch {}
  };

  const print = () => {
    const w = window.open(url, "_blank");
    w?.addEventListener("load", () => w.print());
  };

  if (typeof document === "undefined") return null;

  return (
    <AnimatePresence>
      {open && (
        <ModalPortal label="Résumé viewer" onClose={onClose}>
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col bg-black/85 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          {/* Toolbar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-3 border-b border-white/10 bg-black/60 px-4 py-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="h-4 w-4 shrink-0 text-orange-300" />
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-white">{META.name} — Resume</div>
                <div className="truncate text-[10px] text-white/50">
                  {META.filename} · {META.details}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <ToolBtn onClick={onDownload} icon={<Download className="h-3.5 w-3.5" />} label="Download" />
              <ToolBtn onClick={print} icon={<Printer className="h-3.5 w-3.5" />} label="Print" />
              <ToolBtn
                onClick={() => window.open(url, "_blank")}
                icon={<ExternalLink className="h-3.5 w-3.5" />}
                label="New Tab"
              />
              <ToolBtn onClick={share} icon={<Share2 className="h-3.5 w-3.5" />} label="Share" />
              <button
                onClick={onClose}
                aria-label="Close (Esc)"
                className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/80 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Viewer */}
          <motion.div
            layoutId="resume-preview" transition={{ layout: { duration: 0.2 } }}
            onClick={(e) => e.stopPropagation()}
            className="mx-auto my-4 flex w-full max-w-5xl flex-1 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] shadow-2xl"
          >
            <iframe
              src={`${url}#view=FitH&toolbar=1&navpanes=0`}
              title="Resume fullscreen"
              className="h-full w-full"
            />
          </motion.div>

          <div className="pb-3 pointer-coarse:hidden text-center text-[10px] text-white/40">
            Press <kbd className="rounded border border-white/20 bg-white/5 px-1">Esc</kbd> to close
          </div>
        </motion.div>
        </ModalPortal>
      )}
    </AnimatePresence>
  );
}

function ToolBtn({
  onClick,
  icon,
  label,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-white/80 hover:bg-white/10"
    >
      {icon} <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

// keep profile reference to preserve any indirect ties
void profile;
