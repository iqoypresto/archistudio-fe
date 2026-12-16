"use client";

import { useEffect, useRef, useState } from "react";
import { NotebookPen } from "lucide-react";
import type { AnimationItem } from "lottie-web";

/** Local ledger animation supplied by the user; loaded only while uploading/saving. */
export function ExpenseWritingIndicator() {
  const container = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    let active = true; let player: AnimationItem | undefined;
    const fail = () => { if (active) setPhase("failed"); };
    void import("lottie-web").then(module => {
      if (!active || !container.current) return;
      player = module.default.loadAnimation({ container: container.current, renderer: "svg", loop: true, autoplay: true,
        path: "/animations/spv-finance-upload.json", rendererSettings: { preserveAspectRatio: "xMidYMid meet" } });
      player.addEventListener("DOMLoaded", () => { if (active) setPhase("ready"); });
      player.addEventListener("data_failed", fail); player.addEventListener("error", fail);
    }).catch(fail);
    return () => { active = false; player?.destroy(); };
  }, []);
  return <div aria-hidden="true" data-expense-upload-visual className="relative mx-auto grid aspect-square w-[min(48vw,200px,28dvh)] place-items-center text-primary">
    <div ref={container} className="absolute inset-0" hidden={phase !== "ready"} />
    {phase !== "ready" && <NotebookPen className="size-20" strokeWidth={1.25} />}
  </div>;
}
