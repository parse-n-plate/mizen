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
  title,
  onClick,
  variant,
  size,
  disabled,
  children,
}: Pick<ComponentProps<typeof Button>, "variant" | "size" | "disabled"> & {
  label: string;
  /** What pressing it does, given the current choice. */
  title?: string;
  onClick: () => void;
  /** The menu. */
  children: ReactNode;
}) {
  const style = { variant, size, disabled };
  const filled = variant !== "outline";
  return (
    <div className="flex shrink-0">
      <Button {...style} title={title} className="rounded-r-none max-sm:px-3" onClick={onClick}>
        {label}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            {...style}
            aria-label={`${label} options`}
            className={cn("rounded-l-none px-2", filled ? "ml-px" : "-ml-px")}
          >
            <AltArrowDown aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">{children}</DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
