import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardHeader } from "./Card";

interface ChartCardProps {
  title: string;
  icon?: LucideIcon;
  /** Right side of the header, e.g. a Segmented range control. */
  action?: ReactNode;
  /** One-line summary under the title. */
  subtitle?: ReactNode;
  /** Legend / footnote row under the chart. */
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  index?: number;
}

/** Card shell for a chart: header, optional subtitle, chart body, optional footer. */
export function ChartCard({ title, icon, action, subtitle, footer, children, className, index }: ChartCardProps) {
  return (
    <Card className={className} index={index}>
      <CardHeader title={title} icon={icon} action={action} className={subtitle ? "mb-1" : undefined} />
      {subtitle && <p className="mb-3 text-xs font-semibold text-muted">{subtitle}</p>}
      <div className="min-w-0 flex-1">{children}</div>
      {footer && <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-muted">{footer}</div>}
    </Card>
  );
}

/** Legend swatch for chart footers. */
export function LegendItem({ color, children, dashed }: { color: string; children: ReactNode; dashed?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="inline-block h-2.5 w-2.5 rounded-[3px]"
        style={dashed ? { border: `1.5px dashed ${color}` } : { background: color }}
        aria-hidden
      />
      {children}
    </span>
  );
}
