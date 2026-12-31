import { useWorkspaceMotion } from "@/lib/workspaceMemory";
import { useCompactInteractions } from "@/hooks/use-mobile";
import { GlobeHUD } from "./GlobeHUD";
import { LocationHUD } from "./LocationHUD";
import { FloatingParticles } from "./FloatingParticles";

export function BackgroundHUD() {
  const isMobile = useCompactInteractions();

  const reduced = useWorkspaceMotion();
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Ambient Glow (Keep on all devices) */}
      <div
        className="absolute right-[8%] top-1/2 h-[620px] w-[620px] -translate-y-1/2 rounded-full blur-[180px]"
        style={{
          background:
            "radial-gradient(circle, rgba(249,115,22,0.16), transparent 72%)",
        }}
      />

      {/* Heavy background effects - Desktop only */}
      {!isMobile && (
        <>
          {!reduced && <GlobeHUD />}
          {!reduced && <FloatingParticles />}
          <LocationHUD />
        </>
      )}
    </div>
  );
}