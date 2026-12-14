"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

interface Props {
  href?: string;
  onClick?: () => void;
  label?: string;
}

export function ManagerBackButton({ href, onClick, label = "Kembali" }: Props) {
  return <Button type="button" nativeButton={!href} variant="ghost" size="icon"
    className="manager-back-button" aria-label={label} title={label}
    render={href ? <Link href={href} /> : undefined} onClick={onClick}>
    <ArrowLeft aria-hidden />
  </Button>;
}
