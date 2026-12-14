"use client";
import { useEffect, useRef, useState } from "react";
import type { AnimationItem } from "lottie-web";
export function useConstructionPlayer(reduced: boolean, onComplete: () => void) {
  const container = useRef<HTMLDivElement>(null); const complete = useRef(onComplete);
  const [phase, setPhase] = useState<"loading" | "playing" | "failed">("loading");
  useEffect(() => { complete.current = onComplete; }, [onComplete]);
  useEffect(() => {
    if (reduced) return;
    let active = true; let player: AnimationItem | undefined;
    const fail = () => { if (active) { setPhase("failed"); complete.current(); } };
    void import("lottie-web").then(module => {
      if (!active || !container.current) return;
      player = module.default.loadAnimation({ container: container.current, renderer: "svg", loop: false, autoplay: false,
        path: "/animations/fields-construction.json", rendererSettings: { progressiveLoad: false, preserveAspectRatio: "xMidYMid meet" } });
      player.addEventListener("DOMLoaded", () => { if (active) { setPhase("playing"); player?.goToAndPlay(0, true); } });
      player.addEventListener("complete", () => { if (active) complete.current(); });
      player.addEventListener("data_failed", fail); player.addEventListener("error", fail);
    }).catch(fail);
    return () => { active = false; player?.destroy(); };
  }, [reduced]);
  return { container, phase };
}
