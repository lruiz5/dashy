import type { LucideIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Grid-area name (Today grid). */
  area?: string;
  /** Entrance stagger index. */
  index?: number;
  as?: "section" | "div" | "article";
  "aria-label"?: string;
}

export function Card({ children, className, style, area, index, as: Tag = "section", ...rest }: CardProps) {
  return (
    <Tag
      className={cn("glass card relative flex min-w-0 flex-col", index !== undefined && "rise-in", className)}
      style={{ gridArea: area, ...(index !== undefined ? ({ "--i": index } as CSSProperties) : {}), ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

interface CardHeaderProps {
  title: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
  id?: string;
}

export function CardHeader({ title, icon: Icon, action, className, id }: CardHeaderProps) {
  return (
    <div className={cn("mb-3 flex min-h-[30px] items-center justify-between gap-3", className)}>
      <h2 id={id} className="eyebrow flex min-w-0 items-center gap-2">
        {Icon && <Icon size={14} strokeWidth={2} className="shrink-0 text-accent-text" aria-hidden />}
        {title}
      </h2>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}
