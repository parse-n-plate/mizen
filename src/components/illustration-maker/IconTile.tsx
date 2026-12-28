import type { Ref } from "react";
import type { Starter } from "@/lib/illustration-maker";

/** One saved icon. Opens it in the editor. */
export function IconTile({
  icon,
  onOpen,
  tabIndex,
  ref,
}: {
  icon: Starter;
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
      className="flex size-full min-w-0 cursor-[inherit] flex-col items-center gap-2 rounded-2xl p-3 outline-none hover:bg-stone-100 focus-visible:ring-2 focus-visible:ring-[var(--color-blue)] dark:hover:bg-stone-800"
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
      <span className="w-full truncate text-center text-xs font-medium text-stone-600 dark:text-stone-300">
        {icon.name}
      </span>
    </button>
  );
}
