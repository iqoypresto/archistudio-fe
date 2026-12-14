"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Building2 } from "lucide-react";
import type { AnimationItem } from "lottie-web";
export function ManagerReportUploadVisual() {
  const container = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (reduced !== false) return;
    let active = true; let player: AnimationItem | undefined;
    const fail = () => { if (active) setFailed(true); };
    void import("lottie-web").then(module => {
      if (!active || !container.current) return;
      player = module.default.loadAnimation({ container: container.current, renderer: "svg", loop: true, autoplay: true,
        path: "/animations/sm-report-upload.json", rendererSettings: { preserveAspectRatio: "xMidYMid meet" } });
      player.addEventListener("data_failed", fail); player.addEventListener("error", fail);
    }).catch(fail);
    return () => { active = false; player?.destroy(); };
  }, [reduced]);
  return <div className="manager-transfer-visual" aria-hidden="true">
    <div ref={container} hidden={reduced !== false || failed} />
    {(reduced !== false || failed) && <Building2 size={112} strokeWidth={1.25} />}
  </div>;
}
