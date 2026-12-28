import type { ReactElement } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

/** Names a color as soon as it is pointed at or focused. */
export function ColorTip({
  name,
  side,
  children,
}: {
  name: string;
  /** Point it away from other colors, so it never covers one. */
  side?: "top" | "bottom";
  children: ReactElement;
}) {
  return (
    <TooltipProvider delayDuration={0} disableHoverableContent>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side={side}>{name}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
