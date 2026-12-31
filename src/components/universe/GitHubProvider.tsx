import { createContext, useContext, useRef, type ReactNode, type RefObject } from "react";
import { useInView } from "framer-motion";
import { useGitHubActivity } from "@/hooks/useGitHubActivity";

type Activity = ReturnType<typeof useGitHubActivity> & { ref: RefObject<HTMLDivElement> };
const GitHub = createContext<Activity | null>(null);

export function GitHubProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: "160px" });
  const activity = useGitHubActivity(visible);
  return <GitHub.Provider value={{ ...activity, ref }}>{children}</GitHub.Provider>;
}

export function useGitHub() {
  const value = useContext(GitHub);
  if (!value) throw new Error("Missing GitHubProvider");
  return value;
}
