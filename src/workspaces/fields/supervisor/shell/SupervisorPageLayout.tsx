import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";
import { ArrowLeft, Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { SupervisorMainMenu } from "./SupervisorMainMenu";

export function SupervisorPageLayout({
  headerContent,
  children,
  overlap,
}: {
  headerContent: ReactNode;
  children: ReactNode;
  overlap?: "standard" | "raised";
}) {
  return (
    <>
      <SupervisorPageHeader>{headerContent}</SupervisorPageHeader>
      <SupervisorPageContent overlap={overlap}>{children}</SupervisorPageContent>
    </>
  );
}

export function SupervisorPageContent({
  children,
  overlap = "standard",
}: {
  children: ReactNode;
  overlap?: "standard" | "raised" | "extra-raised";
}) {
  const overlapClass = overlap === "extra-raised"
    ? "-mt-[5.25rem]"
    : overlap === "raised"
      ? "-mt-20"
      : "-mt-17";

  return (
    <div className={cn(
      "relative z-10 min-h-[70dvh] min-w-0 max-w-full rounded-t-[2rem] bg-[var(--project-canvas)] px-4 pb-8 pt-6 [&_button]:min-h-12",
      overlapClass,
    )}>
      {children}
    </div>
  );
}

export function SupervisorPageTitle({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-12 items-center pr-14">
      <h1 className="font-heading text-[1.75rem] font-bold leading-[1.2] tracking-tight">
        {children}
      </h1>
    </div>
  );
}

export function SupervisorPageHeader({
  children,
  variant = "main",
  prominentTitle = false,
  preview = false,
}: {
  children: ReactNode;
  variant?: "main" | "child";
  prominentTitle?: boolean;
  preview?: boolean;
}) {
  if (variant === "child") {
    return (
      <header
        aria-label="Navigasi halaman lapangan"
        className="relative isolate min-h-44 overflow-hidden bg-[var(--project-child-hero-mid)]"
      >
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,var(--project-child-hero-start)_0%,var(--project-child-hero-end)_100%)]" />
        <div className="absolute right-4 top-[calc(env(safe-area-inset-top)+1rem)] z-20">
          {preview ? <span className="grid size-12 place-items-center" aria-hidden><Menu className="size-6" /></span> : <SupervisorMainMenu />}
        </div>
        <div className="relative z-10 px-4 pb-7 pt-[calc(env(safe-area-inset-top)+1rem)] text-white">
          <div className="flex min-h-12 items-center gap-2 pr-14">
            {preview ? <span className="grid size-12 shrink-0 place-items-center" aria-hidden><ArrowLeft className="size-5" /></span> : <SupervisorPageBackButton />}
            <h1 className={`min-w-0 truncate font-heading ${prominentTitle ? "text-xl" : "text-lg"} font-bold leading-tight tracking-tight`}>
              {children}
            </h1>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      aria-label="Navigasi halaman lapangan"
      className="relative isolate min-h-44 overflow-hidden bg-[var(--project-hero-mid)]"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,var(--project-hero-start)_0%,var(--project-hero-mid)_54%,var(--project-hero-end)_100%)]" />
      <div className="absolute right-4 top-[calc(env(safe-area-inset-top)+1.25rem)] z-20">
        {preview ? <span className="grid size-12 place-items-center" aria-hidden><Menu className="size-6" /></span> : <SupervisorMainMenu />}
      </div>
      <div className="relative z-10 px-6 pb-8 pt-[calc(env(safe-area-inset-top)+1.25rem)] text-white">
        {children}
      </div>
    </header>
  );
}

function SupervisorPageBackButton() {
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-lg"
      onClick={() => router.back()}
      aria-label="Kembali"
      className="size-11 min-h-11 min-w-11 shrink-0 rounded-full text-white hover:bg-white/15 hover:text-white focus-visible:ring-white/70"
    >
      <ArrowLeft className="size-5" aria-hidden="true" />
    </Button>
  );
}
