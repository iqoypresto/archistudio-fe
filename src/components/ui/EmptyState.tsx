import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  bare?: boolean;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  bare = false,
  className,
}: EmptyStateProps) {
  const content = (
    <>
      <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-status-muted-bg text-status-muted-fg">
        {icon ?? <Inbox className="size-6" />}
      </div>
      <h3 className="text-base font-semibold text-text-primary">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-sm text-text-secondary">
          {description}
        </p>
      )}
      {action && <div className="mt-4 flex min-h-11 items-center">{action}</div>}
    </>
  );

  if (bare) {
    return (
      <div className={cn("flex flex-col items-center justify-center px-6 py-10 text-center", className)}>
        {content}
      </div>
    );
  }

  return (
    <Card
      className={cn(
        "flex flex-col items-center justify-center gap-0 rounded-xl border-dashed border-border bg-surface px-6 py-10 text-center shadow-none ring-0",
        className
      )}
    >
      {content}
    </Card>
  );
}
