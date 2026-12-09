import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANT: Record<Variant, string> = {
  primary:
    "bg-accent text-on-accent hover:bg-accent-hover accent-glow",
  secondary: "bg-well text-ink well-ring hover:bg-well-strong",
  ghost: "text-muted hover:bg-hover hover:text-ink",
  danger: "bg-well text-bad well-ring hover:bg-bad-soft",
};

const SIZE: Record<Size, string> = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-md gap-2",
  lg: "h-[38px] px-4 text-md gap-2",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
  pill?: boolean;
  children?: ReactNode;
}

export function Button({
  variant = "secondary",
  size = "md",
  icon: Icon,
  pill,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap transition-[background-color,color,transform] duration-150 active:scale-[0.97] disabled:opacity-50",
        pill ? "rounded-full" : "rr-9",
        VARIANT[variant],
        SIZE[size],
        className,
      )}
      {...rest}
    >
      {Icon && <Icon size={size === "sm" ? 14 : 16} strokeWidth={2} aria-hidden />}
      {children}
    </button>
  );
}

const LOOK = {
  boxed: { size: 40, icon: 18, className: "rr-11 bg-well text-ink well-ring hover:bg-well-strong" },
  plain: { size: 28, icon: 16, className: "rr-8 text-ink-2 hover:bg-hover hover:text-ink" },
  small: { size: 24, icon: 13, className: "rr-7 bg-well text-ink well-ring hover:bg-well-strong" },
} as const;
const ICON_SIZE = { 24: "size-6", 28: "size-7", 32: "size-8", 40: "size-10" };

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string;
  /** "boxed" = 40px well button (topbar); "plain" = small borderless (card heads). */
  look?: keyof typeof LOOK;
  /** Other than the default for the look. Set it here, not in `className`: two size utilities would clash. */
  size?: keyof typeof ICON_SIZE;
  badge?: ReactNode;
}

export function IconButton({ icon: Icon, label, look = "boxed", size = LOOK[look].size, badge, className, type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-grid shrink-0 place-items-center transition-colors duration-150 disabled:opacity-40",
        ICON_SIZE[size],
        LOOK[look].className,
        className,
      )}
      {...rest}
    >
      <Icon size={LOOK[look].icon} strokeWidth={1.9} aria-hidden />
      {badge}
    </button>
  );
}
