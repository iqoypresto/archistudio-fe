"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { NotebookPen } from "lucide-react";
import type { AnimationItem } from "lottie-web";

type LottieDefault = typeof import("lottie-web")["default"];
let lottiePromise: Promise<LottieDefault> | null = null;
let dataPromise: Promise<Record<string, unknown>> | null = null;
let cachedLottie: LottieDefault | null = null;
let cachedData: Record<string, unknown> | null = null;

function loadLottieModule(): Promise<LottieDefault> {
  if (!lottiePromise) {
    lottiePromise = import("lottie-web")
      .then(mod => (cachedLottie = mod.default))
      .catch(error => { lottiePromise = null; throw error; });
  }
  return lottiePromise;
}

function loadAnimationData(): Promise<Record<string, unknown>> {
  if (!dataPromise) {
    dataPromise = fetch("/animations/spv-finance-upload.json")
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Record<string, unknown>>;
      })
      .then(data => (cachedData = data))
      .catch(error => { dataPromise = null; throw error; });
  }
  return dataPromise;
}

/** Preloads lottie-web and ledger JSON while the confirmation modal is open. */
export function preloadExpenseWritingAnimation() {
  if (typeof window === "undefined") return;
  void loadLottieModule().catch(() => undefined);
  void loadAnimationData().catch(() => undefined);
}

function cloneData(data: Record<string, unknown>): Record<string, unknown> {
  return typeof structuredClone === "function" ? structuredClone(data) : JSON.parse(JSON.stringify(data)) as Record<string, unknown>;
}

/** Persistent ledger animation; stays mounted across uploading/saving phases. */
export function ExpenseWritingIndicator() {
  const container = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    if (reduced) return;
    let active = true;
    let player: AnimationItem | undefined;
    const fail = () => { if (active) setPhase("failed"); };
    const start = (lottie: LottieDefault, data: Record<string, unknown>) => {
      if (!active || !container.current) return;
      player = lottie.loadAnimation({
        container: container.current, renderer: "svg", loop: true, autoplay: true,
        animationData: cloneData(data), rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
      });
      player.addEventListener("DOMLoaded", () => { if (active) setPhase("ready"); });
      player.addEventListener("data_failed", fail);
      player.addEventListener("error", fail);
    };
    if (cachedLottie && cachedData) {
      start(cachedLottie, cachedData);
    } else {
      void Promise.all([loadLottieModule(), loadAnimationData()]).then(([lottie, data]) => start(lottie, data)).catch(fail);
    }
    return () => { active = false; player?.destroy(); };
  }, [reduced]);
  const showLottie = !reduced && phase === "ready";
  return <div aria-hidden="true" data-expense-upload-visual className="relative mx-auto grid aspect-square w-[min(48vw,200px,28dvh)] place-items-center text-primary">
    <div ref={container} className={`absolute inset-0 transition-opacity duration-150 ${showLottie ? "opacity-100" : "opacity-0"}`} />
    <NotebookPen className={`size-20 transition-opacity duration-150 ${showLottie ? "opacity-0" : "opacity-100"}`} strokeWidth={1.25} />
  </div>;
}
