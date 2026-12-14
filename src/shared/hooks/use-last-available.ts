"use client";
import { useState } from "react";
/** Display-only fallback, never use this value to authorize queries or submissions. */
export function useLastAvailable<T>(value: T | undefined): T | undefined {
  const [last, setLast] = useState(value);
  if (value !== undefined && value !== last) setLast(value);
  return value ?? last;
}
