import { type ComponentProps, type ReactNode } from "react";
import AltArrowDown from "@solar-icons/react/csr/arrows/AltArrowDown";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

/** A button that does one thing, with a menu beside it for choosing what that is. */
export function SplitButton({
  label,
  icon,
  title,
  onClick,
  variant,
  size,
  disabled,
  children,
}: Pick<ComponentProps<typeof Button>, "variant" | "size" | "disabled"> & {
  label: string;
  /** Stands in for the label on small screens. */
  icon?: ReactNode;
  /** What pressing it does, given the current choice. */
  title?: string;
  onClick: () => void;
  /** The menu. */
  children: ReactNode;
}) {
  const style = { variant, size, disabled };
  const quiet = variant === "ghost";
  return (
    <div className="flex shrink-0">
      <Button
        {...style}
        title={title}
        className={cn(
          "rounded-r-none",
          icon && "max-sm:has-[>svg]:px-2",
          quiet && "sm:has-[>svg]:pr-1.5"
        )}
        onClick={onClick}
      >
        {icon}
        <span className={cn(icon && "max-sm:sr-only")}>{label}</span>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            {...style}
            aria-label={`${label} options`}
            className={cn(
              "rounded-l-none",
              quiet ? "has-[>svg]:px-1" : icon && "max-sm:has-[>svg]:px-2",
              variant === "outline" ? "-ml-px" : !quiet && "ml-px"
            )}
          >
            <AltArrowDown aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">{children}</DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
