"use client";

import { useState, type ReactNode } from "react";
import Shuffle from "@solar-icons/react/csr/video/Shuffle";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { STARTERS, type Starter } from "@/lib/illustration-maker";
import { shuffled } from "@/lib/illustration-random";
import { readDraft, writeDraft } from "./draft";
import { IconTile } from "./IconTile";
import { InfiniteGrid } from "./InfiniteGrid";

const VIEW_KEY = "mizen-illustration-gallery";
type View = { random: boolean; infinite: boolean };

const mixed = () => shuffled(STARTERS, Math.random);

/** Every saved icon, in the order of the catalog or a random one. */
export function Gallery({ tabs, onOpen }: { tabs: ReactNode; onOpen: (icon: Starter) => void }) {
  const [view, setView] = useState<View>(() => ({
    random: false,
    infinite: false,
    ...readDraft<View>(VIEW_KEY, () => {}),
  }));
  const [order, setOrder] = useState(mixed);
  const change = (update: Partial<View>) => {
    const next = { ...view, ...update };
    setView(next);
    writeDraft(VIEW_KEY, next);
  };
  const icons = view.random ? order : STARTERS;

  return (
    <main className="flex h-dvh flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <header className="mx-auto flex w-full max-w-[1160px] flex-wrap items-center gap-x-5 gap-y-3 px-4 py-4 lg:px-6">
        <h1 className="sr-only">Illustration maker</h1>
        {tabs}
        <div className="flex min-h-9 items-center gap-5 text-sm font-medium sm:ml-auto">
          {view.random && (
            <Button size="sm" variant="outline" onClick={() => setOrder(mixed())}>
              <Shuffle aria-hidden />
              Shuffle
            </Button>
          )}
          <label className="flex items-center gap-2">
            <Switch
              checked={view.random}
              onCheckedChange={(random) => {
                if (random) setOrder(mixed());
                change({ random });
              }}
            />
            Random
          </label>
          <label className="flex items-center gap-2">
            <Switch checked={view.infinite} onCheckedChange={(infinite) => change({ infinite })} />
            Infinite grid
          </label>
        </div>
      </header>
      {view.infinite ? (
        <InfiniteGrid icons={icons} onOpen={onOpen} />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ul className="mx-auto grid max-w-[1160px] grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2 px-4 pb-10 sm:grid-cols-[repeat(auto-fill,minmax(128px,1fr))] lg:px-6">
            {icons.map((icon) => (
              <li key={icon.from} className="aspect-square">
                <IconTile icon={icon} onOpen={() => onOpen(icon)} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
