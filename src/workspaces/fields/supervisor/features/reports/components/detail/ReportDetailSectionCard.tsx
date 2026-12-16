import type { ReactNode } from "react";
import { FileText, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";

export function ReportDetailSectionCard({
  title,
  children,
  trailing,
  contentClassName = "p-3",
  icon: Icon = FileText,
}: {
  title: string;
  children: ReactNode;
  trailing?: ReactNode;
  contentClassName?: string;
  icon?: LucideIcon;
}) {
  return (
    <Card className="spv-detail-card gap-0 overflow-hidden py-0 ring-0">
      <CardHeader className="spv-detail-card-header">
        <CardTitle className="spv-detail-card-title">
          <Icon aria-hidden="true" /><h3>{title}</h3>
        </CardTitle>
        {trailing}
      </CardHeader>
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}
