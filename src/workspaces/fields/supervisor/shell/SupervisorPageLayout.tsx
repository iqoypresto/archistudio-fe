import { Button } from "@/shared/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { SupervisorMainMenu } from "./SupervisorMainMenu";
import { SupervisorProfileAvatar } from "./SupervisorProfileAvatar";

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
  return (
    <div data-overlap={overlap} className="spv-content-panel relative z-10 min-h-[70dvh] min-w-0 max-w-full spv-panel-top bg-[var(--project-canvas)]">
      {children}
    </div>
  );
}

export function SupervisorPageTitle({ children }: { children: ReactNode }) {
  return (
    <div className="flex spv-touch items-center pr-14">
      <h1 className="font-heading spv-text-display font-bold tracking-tight">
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
  showAccount = true,
}: {
  children: ReactNode;
  variant?: "main" | "child";
  prominentTitle?: boolean;
  preview?: boolean;
  showAccount?: boolean;
}) {
  if (variant === "child") {
    return (
      <header
        aria-label="Navigasi halaman lapangan"
        className="spv-child-header relative isolate min-h-44 overflow-hidden bg-[var(--project-child-hero-mid)]"
      >
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,var(--project-child-hero-start)_0%,var(--project-child-hero-end)_100%)]" />
        <div className="absolute right-4 top-[calc(env(safe-area-inset-top)+1rem)] z-20">
          {showAccount && (preview ? <span className="spv-account-trigger grid size-12 place-items-center" aria-hidden><SupervisorProfileAvatar /></span> : <SupervisorMainMenu />)}
        </div>
        <div className="relative z-10 px-4 pb-7 pt-[calc(env(safe-area-inset-top)+1rem)] text-white">
          <div className="flex spv-touch items-center gap-2 pr-14">
            {preview ? <span className="grid size-12 shrink-0 place-items-center" aria-hidden><ArrowLeft className="size-5" /></span> : <SupervisorPageBackButton />}
            <h1 className={`min-w-0 truncate font-heading ${prominentTitle ? "spv-text-title" : "spv-text-heading"} font-bold tracking-tight`}>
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
        {showAccount && (preview ? <span className="spv-account-trigger grid size-12 place-items-center" aria-hidden><SupervisorProfileAvatar /></span> : <SupervisorMainMenu />)}
      </div>
      <div className="spv-main-header-content relative z-10 px-6 pt-[calc(env(safe-area-inset-top)+1.25rem)] text-white">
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
      className="size-11 spv-touch spv-touch shrink-0 spv-radius-pill text-white hover:bg-white/15 hover:text-white focus-visible:ring-white/70"
    >
      <ArrowLeft className="size-5" aria-hidden="true" />
    </Button>
  );
}
