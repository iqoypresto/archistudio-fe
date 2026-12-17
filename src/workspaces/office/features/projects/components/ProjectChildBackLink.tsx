import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

interface ProjectChildBackLinkProps {
  projectId: string;
  className?: string;
}

export function ProjectChildBackLink({ projectId, className }: ProjectChildBackLinkProps) {
  return (
    <Link
      href={`/office/projects/${projectId}`}
      className={cn(
        buttonVariants({ variant: "outline", size: "sm" }),
        "h-11 w-fit gap-1.5 border-border bg-surface px-3 text-xs text-text-secondary hover:bg-surface-active hover:text-text-primary sm:h-9",
        className,
      )}
    >
      <ArrowLeft className="size-3.5" aria-hidden="true" />
      Kembali ke Overview &amp; Area
    </Link>
  );
}
