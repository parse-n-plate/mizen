import type { Ref } from "react";
import type { Starter } from "@/lib/illustration-maker";
import { cn } from "@/lib/utils";

/** One saved icon. Opens it in the editor. */
export function IconTile({
  icon,
  marked,
  named,
  onOpen,
  tabIndex,
  ref,
}: {
  icon: Starter;
  /** Whether it has annotations. */
  marked: boolean;
  /** Always shows the name, rather than only when pointed at. */
  named?: boolean;
  onOpen: () => void;
  tabIndex?: number;
  ref?: Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={ref}
      type="button"
      tabIndex={tabIndex}
      onClick={onOpen}
      className="group relative flex size-full min-w-0 cursor-[inherit] flex-col items-center gap-2 rounded-2xl p-3 outline-none hover:bg-stone-100 focus-visible:ring-2 focus-visible:ring-[var(--color-blue)] dark:hover:bg-stone-800"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/assets/illustrations/${icon.from}.svg`}
        alt=""
        width={128}
        height={128}
        draggable={false}
        className="min-h-0 w-full flex-1 object-contain"
      />
      {/* Takes up its space either way, so nothing moves. Touch screens cannot point, so they keep it. */}
      <span
        className={cn(
          "w-full truncate text-center text-xs font-medium text-stone-600 dark:text-stone-300",
          !named &&
            "opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100"
        )}
      >
        {icon.name}
      </span>
      {marked && (
        <span className="absolute right-2.5 top-2.5 size-2.5 rounded-full bg-[var(--color-blue)] ring-2 ring-white dark:ring-stone-900">
          <span className="sr-only">, annotated</span>
        </span>
      )}
    </button>
  );
}
