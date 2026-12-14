"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AuthBrand } from "@/shared/components/auth/AuthBrand";
import { useFieldsEntryReadiness } from "@/core/auth/use-fields-entry-readiness";
import type { FieldsEntryRole } from "@/core/auth/fields-entry.store";
import { getRoleLabel } from "@/core/auth/role";
import { useConstructionPlayer } from "./use-construction-player";
export function FieldsEntrySplash({ role, onFinish }: { role: FieldsEntryRole; onFinish: () => void }) {
  const reduced = Boolean(useReducedMotion());
  const [animationDone, setAnimationDone] = useState(false); const [holdDone, setHoldDone] = useState(false); const [closing, setClosing] = useState(false);
  const settled = useFieldsEntryReadiness(role);
  const roleLabel = getRoleLabel(role);
  const { container, phase } = useConstructionPlayer(reduced, () => setAnimationDone(true));
  useEffect(() => {
    const deadline = window.setTimeout(() => setClosing(true), 8000);
    const cancel = () => onFinish(); window.addEventListener("popstate", cancel);
    const previous = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.clearTimeout(deadline); window.removeEventListener("popstate", cancel); document.body.style.overflow = previous; };
  }, [onFinish]);
  useEffect(() => {
    if (!animationDone || reduced) return;
    const hold = window.setTimeout(() => setHoldDone(true), 600);
    return () => window.clearTimeout(hold);
  }, [animationDone, reduced]);
  useEffect(() => { if (settled && (reduced || holdDone)) { const exit = window.setTimeout(() => setClosing(true), 0); return () => window.clearTimeout(exit); } }, [settled, reduced, holdDone]);
  return <AnimatePresence onExitComplete={onFinish}>{!closing && <motion.div key="fields-entry" className="fields-entry-splash" role="status" aria-busy="true" aria-label={`Menyiapkan Beranda ${roleLabel}`}
    initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
    <span className="sr-only">Login berhasil. Menyiapkan Beranda {roleLabel}…</span>
    <div aria-hidden="true" className={`fields-entry-scene ${reduced || phase === "failed" ? "is-static" : ""}`} data-playing={phase === "playing"}>
      {!reduced && <div ref={container} className="fields-entry-construction" />}<AuthBrand variant="entry" />
    </div>
  </motion.div>}</AnimatePresence>;
}
