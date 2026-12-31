import { GraduationCap, ExternalLink } from "lucide-react";
import { education } from "@/data/universe";
import universityLogo from "@/assets/chandigarh-university.png";

export function EducationCard() {
  const best = Math.max(...education.semesters.map(s => s.gpa));
  const year = education.duration.match(/\d{4}$/)?.[0];

  return (
    <div className="@container flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 @min-[420px]:flex-row">
        {/* University Information */}
        <div className="min-w-0 flex-1">
          <div className="text-xs uppercase tracking-[0.2em] text-white/60">
            Education
          </div>

          {/* University Logo + Name */}
          <div className="mt-2 flex min-w-0 items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/10 bg-white p-1.5 shadow-[0_0_20px_rgba(249,115,22,0.08)]">
              <img
                src={universityLogo}
                alt="Chandigarh University logo"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <div className="text-lg font-semibold text-white">
                {education.university}
              </div>

              <div className="text-[11px] text-white/65">
                {education.degree} · {education.duration}
              </div>
            </div>
          </div>
        </div>

        {/* CGPA + Result */}
        <div className="flex shrink-0 items-center gap-2 @min-[420px]:flex-col">
          {/* CGPA Badge */}
          <div className="flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-400/10 px-2.5 py-1 text-xs text-orange-300">
            <GraduationCap className="h-3 w-3" />
            CGPA {education.cgpa}
          </div>

          {/* View Result */}
          <a
            href={education.resultLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-medium text-black shadow-[0_8px_25px_-10px_rgba(255,255,255,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/90"
          >
            <ExternalLink className="h-3 w-3" />
            View Result
          </a>
        </div>
      </div>

      <figure aria-label="Semester grades on a scale from zero to ten">
        <figcaption className="mb-3 flex justify-between text-xs font-medium text-white/85">
          Semester performance <span className="font-normal text-white/60">SGPA / 10</span>
        </figcaption>
        <div className="relative ml-5 h-[clamp(8rem,28cqw,10.5rem)]">
          {[0, 2, 4, 6, 8, 10].map(tick => (
            <div key={tick} aria-hidden="true" className="absolute inset-x-0 border-t border-white/[0.09]" style={{bottom: tick * 10 + "%"}}>
              <span className="absolute right-full mr-2 -translate-y-1/2 text-[10px] tabular-nums text-white/50">{tick}</span>
            </div>
          ))}
          <ol className="absolute inset-0 grid grid-cols-8">
            {education.semesters.map(({sem, gpa}) => (
              <li key={sem} tabIndex={0} aria-label={`Semester ${sem}, SGPA ${gpa} out of 10${gpa === best ? ", highest" : ""}`}
                title={`Semester ${sem} · ${gpa.toFixed(2)} / 10`}
                className="group/bar relative flex items-end justify-center rounded-sm focus-visible:outline-1 focus-visible:outline-orange-300">
                <div style={{height: gpa * 10 + "%"}} className={`relative w-[43%] max-w-6 rounded-t-[4px] bg-gradient-to-t transition-[filter] group-hover/bar:brightness-125 group-focus/bar:brightness-125 ${gpa === best ? "from-orange-500 to-amber-300" : "from-orange-600/45 to-orange-400/80"}`}>
                  <span className={`absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-[clamp(9px,3cqw,11px)] font-medium tabular-nums ${gpa === best ? "text-amber-200" : "text-white/85"}`}>{gpa.toFixed(2)}</span>
                </div>
                <span className="absolute top-full mt-1.5 text-[10px] text-white/65">S{sem}</span>
              </li>
            ))}
          </ol>
        </div>
      </figure>
      <dl className="mt-4 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-3 text-center">
        {[["Highest SGPA", best.toFixed(2)], ["Semesters", education.semesters.length], ["Graduation", year]].map(([title, value]) => (
          <div key={title} className="flex flex-col-reverse">
            <dt className="text-[10px] text-white/60">{title}</dt>
            <dd className="text-sm font-semibold tabular-nums text-white">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
