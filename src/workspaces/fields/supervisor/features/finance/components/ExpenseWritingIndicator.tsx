"use client";

import { motion, useReducedMotion } from "motion/react";
import { Pencil } from "lucide-react";

/** A small notebook motif; only transforms animate and no external assets load. */
export function ExpenseWritingIndicator() {
  const reduced = useReducedMotion();
  return <div aria-hidden="true" className="relative mx-auto flex h-28 w-32 items-center justify-center">
    <div className="relative w-24 space-y-3 rounded-lg border border-primary bg-primary-soft py-6 pr-4 pl-5">
      {[0, 1, 2].map(line => <motion.span key={line} className="block h-0.5 origin-left rounded-full bg-primary"
        animate={reduced ? undefined : { scaleX: [0.2, 1, 1, 0.2] }}
        transition={{ duration: 2.4, delay: line * 0.2, repeat: Infinity, ease: "easeInOut" }} />)}
      <motion.span className="absolute top-3 right-1 text-primary"
        animate={reduced ? undefined : { x: [-12, 8, -12], y: [0, 0, 24] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}><Pencil className="size-6" /></motion.span>
    </div>
  </div>;
}
