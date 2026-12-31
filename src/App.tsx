import { useLayoutEffect } from "react";
import { MotionConfig } from "framer-motion";
import { useWorkspaceMotion } from "@/lib/workspaceMemory";
import Home from "./pages/Home";

export default function App() {
  const reduced = useWorkspaceMotion();
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduced);
  }, [reduced]);
  return <MotionConfig reducedMotion={reduced ? "always" : "user"}><Home /></MotionConfig>;
}
