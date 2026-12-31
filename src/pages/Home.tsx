import { ReleaseHistory } from "@/components/universe/ReleaseHistory";
import type { Panel } from "@/lib/terminalWorkflows";
import { GitHubProvider } from "@/components/universe/GitHubProvider";
import { BootSequence } from "@/components/universe/BootSequence";
import { GlassCard } from "@/components/universe/GlassCard";
import { HeroCard } from "@/components/universe/HeroCard";
import { ProjectsCard } from "@/components/universe/ProjectsCard";
import { StackOrbitCard } from "@/components/universe/StackOrbitCard";
import { TimelineCard } from "@/components/universe/TimelineCard";
import { StatsCard } from "@/components/universe/StatsCard";
import { ContactCard } from "@/components/universe/ContactCard";
import { ResumeCard } from "@/components/universe/ResumeCard";
import { EducationCard } from "@/components/universe/EducationCard";
import { AchievementsCard } from "@/components/universe/AchievementsCard";
import { BeyondCard } from "@/components/universe/BeyondCard";
import { NowBuildingCard } from "@/components/universe/NowBuildingCard";
import { BackgroundHUD } from "@/components/universe/BackgroundHUD";
import { CommandPalette } from "@/components/universe/CommandPalette";
import { FinalChapter } from "@/components/universe/FinalChapter";
import { FooterSignature } from "@/components/universe/FooterSignature";
import { TopBar } from "@/components/universe/TopBar";
import { Terminal } from "@/components/universe/Terminal";
import { AssistantOrb } from "@/components/universe/AssistantOrb";
import { EasterEggs } from "@/components/universe/EasterEggs";
import { Cursor } from "@/components/universe/Cursor";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { RecruiterMode } from "@/components/universe/RecruiterMode";
import { commandShortcut, useCompactInteractions } from "@/hooks/use-mobile";
import { CertificationsCard } from "@/components/universe/CertificationsCard";
import { ResearchCard } from "@/components/universe/ResearchCard";


export default function Home() {
  const [panel, setPanel] = useState<Panel>();
  const openRecruiter = () => setPanel("recruiter");
  const closePanel = () => setPanel(undefined);
  const isMobile = useCompactInteractions();
  return (
    <GitHubProvider>
    <div className="relative min-h-screen overflow-x-hidden">
      <BootSequence />
      {!isMobile && <Cursor />}
      <EasterEggs />
      <TopBar status={panel === "status"} onPanel={setPanel} close={closePanel} />
      <CommandPalette onPanel={setPanel} />
      <AnimatePresence>
        {panel === "recruiter" && <RecruiterMode key="recruiter" onClose={closePanel} />}
        {panel === "changelog" && <ReleaseHistory key="changelog" onClose={closePanel} />}
      </AnimatePresence>
      <Terminal onPanel={setPanel} />
      <AssistantOrb onRecruiter={openRecruiter} />

      <BackgroundHUD />

<main className="relative z-10 mx-auto w-full max-w-[1400px] px-4 py-6">
        <div className="grid grid-cols-12 gap-4 [grid-auto-rows:minmax(140px,auto)]">
          <GlassCard id="hero" span="xl"><HeroCard onRecruiter={openRecruiter} /></GlassCard>
          <GlassCard id="stack" className="min-w-0 self-start" span="md"><StackOrbitCard /></GlassCard>

          <GlassCard id="projects" span="lg"><ProjectsCard /></GlassCard>
          <GlassCard id="timeline" span="md"><TimelineCard /></GlassCard>
          <GlassCard id="now" span="sm" className="lg:col-span-3"><NowBuildingCard /></GlassCard>

          <GlassCard id="education" className="min-w-0 self-start" span="lg"><EducationCard /></GlassCard>
          <GlassCard id="research" span="lg"><ResearchCard /></GlassCard>

<GlassCard id="certifications" span="lg">
  <CertificationsCard />
</GlassCard>

<GlassCard id="stats" className="min-w-0 self-start" span="md">
  <StatsCard />
</GlassCard>
          
          <GlassCard id="resume" span="sm" className="min-w-0 self-start lg:col-span-3"><ResumeCard open={panel === "resume"} setOpen={open => setPanel(open ? "resume" : undefined)} /></GlassCard>

          <GlassCard id="achievements" className="min-w-0 self-start" span="md"><AchievementsCard /></GlassCard>
          <GlassCard id="beyond" span="xl"><BeyondCard /></GlassCard>


          <GlassCard id="contact" span="lg" className="lg:col-span-5"><ContactCard /></GlassCard>
          <GlassCard id="final" span="xl" className="lg:col-span-7"><FinalChapter /></GlassCard>
        </div>

        <FooterSignature />

        <div className="mt-6 flex flex-col items-center gap-1 pb-12 text-center">
          {isMobile ? (
            <div className="text-xs text-white/30">Tap a technology for details · tap the orb to ask JARVIS</div>
          ) : (
          <div className="text-xs text-white/30">
            Drag cards · press {commandShortcut} to search · ` for terminal · ask the orb · try typing{" "}
            <span className="font-mono text-orange-300">matrix</span>,{" "}
            <span className="font-mono text-orange-300">coffee</span>,{" "}
            <span className="font-mono text-orange-300">future</span>,{" "}
            <span className="font-mono text-orange-300">sudo hire-me</span>
          </div>
          )}

          <div className="text-[10px] uppercase tracking-[0.3em] text-white/20">
            Manoranjan OS · An Interactive Digital Universe
          </div>
        </div>
      </main>
    </div>
    </GitHubProvider>
  );
}