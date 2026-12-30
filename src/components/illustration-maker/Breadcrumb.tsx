import { Children, type ReactNode } from "react";
import AltArrowLeft from "@solar-icons/react/csr/arrows/AltArrowLeft";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** The way back to the page this is part of, then where you are. Small screens show the first step as an arrow. */
export function Breadcrumb({
  home = "All icons",
  onHome,
  children,
}: {
  home?: string;
  onHome: () => void;
  children: ReactNode;
}) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
      <ol className="flex items-center text-sm">
        <li className="shrink-0">
          <Crumb label={home} onClick={onHome}>
            <AltArrowLeft aria-hidden className="sm:hidden" />
            <span className="max-sm:hidden">{home}</span>
          </Crumb>
        </li>
        {Children.toArray(children).map((child, index) => (
          <li key={index} className="flex min-w-0 items-center last:flex-1">
            <span
              aria-hidden
              className={cn("text-stone-300 dark:text-stone-600", index === 0 && "max-sm:hidden")}
            >
              /
            </span>
            {child}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** A step that can be gone back to. */
export function Crumb({
  label,
  onClick,
  children = label,
}: {
  label: string;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      aria-label={label}
      onClick={onClick}
      className="min-w-0 px-2 font-medium text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
    >
      {children}
    </Button>
  );
}
