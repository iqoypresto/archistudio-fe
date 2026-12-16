"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { FolderUp } from "lucide-react";
import type { AnimationItem } from "lottie-web";
export function ReportUploadVisual() {
  const container = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    if (reduced !== false) return;
    let active = true; let player: AnimationItem | undefined;
    const fail = () => { if (active) setPhase("failed"); };
    void import("lottie-web").then(module => {
      if (!active || !container.current) return;
      setPhase("loading");
      player = module.default.loadAnimation({ container: container.current, renderer: "svg", loop: true, autoplay: true,
        path: "/animations/spv-report-upload.json", rendererSettings: { preserveAspectRatio: "xMidYMid meet" } });
      player.addEventListener("DOMLoaded", () => { if (active) setPhase("ready"); });
      player.addEventListener("data_failed", fail); player.addEventListener("error", fail);
    }).catch(fail);
    return () => { active = false; player?.destroy(); };
  }, [reduced]);
  return <div aria-hidden="true" data-report-upload-visual className="relative grid aspect-square w-[min(60vw,260px,32dvh)] place-items-center text-primary">
    <div ref={container} className="absolute inset-0" hidden={reduced !== false || phase !== "ready"} />
    {(reduced !== false || phase !== "ready") && <FolderUp className="size-24" strokeWidth={1.25} />}
  </div>;
}
