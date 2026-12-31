import { useState } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { certifications, education, profile, projects, researchPapers, technologies } from "@/data/universe";
import { action, heading, panel, primary, Workspace } from "./Workspace";

const categories = [...new Set(technologies.map(t => t.category))];
const credentials = [
  { title: "Certifications", items: certifications.map(c => ({ title: c.name, meta: c.issuer, ...c })) },
  { title: "Research publications", items: researchPapers.map(p => ({ meta: p.authors, ...p })) },
];

export function RecruiterMode({ onClose }: { onClose: () => void }) {
  const [preview, setPreview] = useState(false);
  const { links } = profile;
  return (
    <Workspace title="Recruiter Mode" onClose={onClose}>
      <section className="flex flex-col items-start gap-5 sm:flex-row sm:gap-8">
        <img src={profile.avatar} alt={profile.name} className="size-24 rounded-3xl border border-orange-300/25 object-cover sm:size-40" />
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">{profile.name}</h1>
          <p className="mt-2 font-medium text-orange-200">{profile.role}</p>
          <p className="my-3 max-w-3xl">{profile.bio}</p>
          <p className="text-xs text-emerald-300">{profile.status}</p>
          <p className="mt-1 text-xs">{profile.location}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a className={primary} href={links.resume} download><Download size={15} />Download résumé</a>
            <button className={action} aria-expanded={preview} onClick={() => setPreview(!preview)}>{preview ? "Hide résumé" : "Preview résumé"}</button>
            <a className={action} href={`mailto:${links.email}`}>Email</a>
            <a className={action} href={links.github} target="_blank" rel="noreferrer">GitHub</a>
            <a className={action} href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </div>
      </section>
      {preview && (
        <section className={panel}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-white">Résumé preview</h2>
            <a href={links.resume} target="_blank" rel="noreferrer" className="text-orange-200 underline">Open PDF in new tab</a>
          </div>
          <iframe title="Manoranjan Kumar résumé" className="h-[65dvh] w-full rounded-xl" src={links.resume} />
        </section>
      )}
      <section className="mt-3">
        <h2 className={heading}>Featured engineering projects</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map(p => (
            <a key={p.id} href={p.live} target="_blank" rel="noreferrer" className={panel + " transition-colors hover:border-orange-400/50"}>
              <div className="flex items-center gap-3 font-semibold text-white">
                <img src={p.logo} alt="" className="size-10 rounded-xl object-contain" />
                {p.name}<ArrowUpRight className="ml-auto shrink-0 text-orange-300" size={16} />
              </div>
              <p className="mt-3 text-xs leading-relaxed">{p.tagline}</p>
            </a>
          ))}
          <div className={panel}>
            <h2 className={heading}>Education</h2>
            <p className="font-semibold text-white">{education.university}</p>
            <p>{education.degree}</p><p className="text-xs">{education.duration}</p>
            <a href={education.resultLink} target="_blank" rel="noreferrer" className="mt-2 inline-block text-orange-200 underline underline-offset-4">CGPA {education.cgpa}/10</a>
          </div>
        </div>
      </section>
      <section className={panel}>
        <h2 className={heading}>Technical expertise</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(category => (
            <div key={category}>
              <h3 className="font-medium text-white">{category}</h3>
              <p className="text-xs leading-relaxed">{technologies.filter(t => t.category === category).map(t => t.name).join(" · ")}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        {credentials.map(group => (
          <section className={panel} key={group.title}>
            <h2 className={heading}>{group.title}</h2>
            {group.items.map(item => (
              <a key={item.title} href={item.link} target="_blank" rel="noreferrer" className="block border-t border-white/10 py-3 text-white hover:text-orange-200">
                {item.title} <ArrowUpRight className="inline" size={14} />
                <span className="block text-xs text-white/60">{item.meta} · {item.year}</span>
              </a>
            ))}
          </section>
        ))}
      </div>
    </Workspace>
  );
}
