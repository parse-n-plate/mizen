import AltArrowDown from "@solar-icons/react/csr/arrows/AltArrowDown";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const ALL = "";

/** Narrows a list down to one value. `all` is what it is called when it does not. */
export function FilterMenu({
  label,
  all,
  value,
  options,
  onPick,
}: {
  label: string;
  all: string;
  value: string;
  options: { name: string; count: number }[];
  onPick: (value: string) => void;
}) {
  const total = options.reduce((sum, { count }) => sum + count, 0);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`${label}: ${value || all}`}>
          {value || all}
          <AltArrowDown aria-hidden className="size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="max-h-[min(28rem,70dvh)] min-w-52 overflow-y-auto"
      >
        <DropdownMenuRadioGroup value={value} onValueChange={onPick}>
          {[{ name: ALL, count: total }, ...options].map(({ name, count }) => (
            <DropdownMenuRadioItem key={name} value={name}>
              <span className="flex-1">{name || all}</span>
              <span className="ml-4 text-xs tabular-nums text-muted-foreground">{count}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
