"use client";

import { useId } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LoaderCircle } from "lucide-react";
import type { ManagerPdfState } from "../hooks/use-manager-pdf-download";
import type { ManagerPdfTransfer } from "../api/manager-pdf.api";

const documentPath = "M14 2H58Q62 2 65 5L90 30Q94 34 94 40V98Q94 110 82 110H14Q2 110 2 98V14Q2 2 14 2Z";

export function ManagerPdfDownloadVisual({ state, transfer, onComplete }: { state: ManagerPdfState; transfer: ManagerPdfTransfer; onComplete: () => void }) {
  const clipId = useId();
  const reduce = useReducedMotion();
  const pending = state === "pending";
  const received = transfer.percentage;
  const fill = received !== null && state !== "confirm" ? 112 - received * 1.2 : 120;
  const mark = state === "error" ? "M35 48l26 26M61 48L35 74" : "M48 43v31m-12-12 12 12 12-12";
  return <div className="manager-pdf-visual-stage"><AnimatePresence mode="wait" initial={false}>
    {state === "ready" ? <motion.button key="complete" type="button" className="manager-pdf-complete" onClick={onComplete}
      aria-label="Selesai, tutup unduhan PDF" title="Selesai"
      initial={{ opacity: 0, scale: reduce ? 1 : 0.92 }} animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
      whileTap={reduce ? undefined : { scale: 0.96 }}>
      <svg viewBox="0 0 36 36" fill="none" aria-hidden>
        <motion.path d="M8 18l7 7 13-14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.08 }} />
      </svg>
    </motion.button> : <motion.div key="document" className={`manager-pdf-document manager-pdf-document-${state}`} aria-hidden
      initial={{ opacity: 0, scale: reduce ? 1 : 0.98 }}
      animate={{ opacity: 1, scale: 1, y: pending && !reduce ? [0, -3, 0] : 0 }}
      exit={{ opacity: 0, scale: reduce ? 1 : 0.94 }}
      transition={{ opacity: { duration: reduce ? 0 : 0.18 }, scale: { duration: reduce ? 0 : 0.2 }, y: { duration: 2, repeat: pending && !reduce ? Infinity : 0, ease: "easeInOut" } }}>
    <svg className="manager-pdf-document-art" viewBox="0 0 96 112">
      <defs><clipPath id={clipId}><path d={documentPath} /></clipPath></defs>
      <path d={documentPath} fill="var(--sm-accent-soft)" stroke="var(--sm-rule)" strokeWidth="2" />
      <g clipPath={`url(#${clipId})`}>
        <motion.g initial={false} animate={{ y: fill }} transition={{ duration: reduce ? 0 : 0.3, ease: "easeOut" }}>
          <motion.path d="M0 7Q24-5 48 7T96 7T144 7T192 7V132H0Z" fill="currentColor"
            animate={pending && received !== null && !reduce ? { x: [0, -96] } : { x: 0 }}
            transition={pending && received !== null && !reduce ? { duration: 1.5, ease: "linear", repeat: Infinity } : { duration: 0 }} />
        </motion.g>
      </g>
      <path d="M62 5v25q0 6 6 6h22" fill="none" stroke="var(--sm-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
      {!pending && <motion.path key={state} d={mark} fill="none"
        stroke={state === "error" ? "var(--sm-danger)" : "var(--sm-accent)"}
        strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 0.3 }} />}
    </svg>
    {pending && received === null && <span className="manager-pdf-document-wait"><LoaderCircle className="manager-pdf-spinner" /></span>}
  </motion.div>}
  </AnimatePresence></div>;
}
