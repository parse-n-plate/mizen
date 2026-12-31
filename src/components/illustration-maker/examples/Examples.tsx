"use client";

import { useDeferredValue, useEffect, useRef, useState } from "react";
import AltArrowLeft from "@solar-icons/react/csr/arrows/AltArrowLeft";
import AltArrowRight from "@solar-icons/react/csr/arrows/AltArrowRight";
import Monitor from "@solar-icons/react/csr/devices/Monitor";
import Smartphone from "@solar-icons/react/csr/devices/Smartphone";
import Shuffle from "@solar-icons/react/csr/video/Shuffle";
import Moon from "@solar-icons/react/csr/weather/Moon";
import Sun from "@solar-icons/react/csr/weather/Sun";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { STARTERS } from "@/lib/illustration-maker";
import { cn } from "@/lib/utils";
import { Breadcrumb } from "../Breadcrumb";
import { ColorTip } from "../ColorTip";
import { readDraft, writeDraft } from "../draft";
import { MakerHeader, type Page } from "../MakerHeader";
import { Section, Tiles, choice } from "../Picker";
import { Segments } from "../Segments";
import { isTyping } from "../typing";
import { Frame } from "./Frame";
import { useSamples, type Sample } from "./recipes";
import { GROUPS, SCENES, type Scene } from "./scenes";

// Named after what the page was first called, so earlier choices are kept.
const KEY = "mizen-illustration-scenarios";
type Screen = "phone" | "desktop";
type Setup = {
  dark: boolean;
  screen: Screen;
  sample: string;
  /** Only the examples whose icons were changed. */
  icons: Record<string, string[]>;
  /** Icons in the text of the directions, not listed under it. */
  inline: boolean;
};

/** What the examples show until something is changed. */
const ORIGINAL: Pick<Setup, "sample" | "icons"> = { sample: "cookies", icons: {} };

const SCREENS: Record<Screen, [number, number]> = { phone: [390, 844], desktop: [1280, 800] };
/** Wide enough to show most of a page, and still laid out as on a phone. */
const THUMBNAIL: [number, number] = [600, 450];

const known = new Set(STARTERS.map(({ from }) => from));
const iconsOf = ({ id, icons = [] }: Scene, setup: Setup) =>
  icons.map((icon, slot) => {
    const swapped = setup.icons[id]?.[slot];
    return swapped && known.has(swapped) ? swapped : icon;
  });

/** Any of a list, other than the ones to leave out. */
const pick = <T,>(list: T[], not: T[]): T => {
  const left = list.filter((one) => !not.includes(one));
  return left[Math.floor(Math.random() * left.length)];
};

/** Other icons for each example. The ones that follow a recipe get another recipe. */
function randomSetup(scenes: Scene[], setup: Setup, samples: Sample[]): Partial<Setup> {
  const icons = { ...setup.icons };
  for (const scene of scenes) {
    if (!scene.icons) continue;
    // Never the same icon twice, or one that was already there.
    const used = iconsOf(scene, setup);
    icons[scene.id] = scene.icons.map(() => {
      const icon = pick([...known], used);
      used.push(icon);
      return icon;
    });
  }
  if (!scenes.some(({ recipe }) => recipe)) return { icons };
  const ids = samples.map(({ id }) => id);
  return { icons, sample: pick(ids, [setup.sample]) };
}

const sceneFromUrl = () => {
  const open = new URLSearchParams(location.search).get("example");
  return SCENES.find(({ id }) => id === open) ?? null;
};
const urlOf = (scene: Scene | null) => `?page=examples${scene ? `&example=${scene.id}` : ""}`;

/** App screens to try the icons, recipes and branding in. */
export function Examples({ onPage }: { onPage: (page: Page) => void }) {
  const [setup, setSetup] = useState<Setup>(() => ({
    dark: false,
    screen: "phone",
    ...ORIGINAL,
    inline: false,
    ...readDraft<Setup>(KEY, () => {}),
  }));
  const [group, setGroup] = useState<Scene["group"] | null>(null);
  const [scene, setScene] = useState(sceneFromUrl);
  const samples = useSamples();
  const sample = samples.find(({ id }) => id === setup.sample) ?? samples[0];

  useEffect(() => {
    const follow = () => setScene(sceneFromUrl());
    addEventListener("popstate", follow);
    return () => removeEventListener("popstate", follow);
  }, []);

  const change = (update: Partial<Setup>) => {
    const next = { ...setup, ...update };
    setSetup(next);
    writeDraft(KEY, next);
  };
  const original = sample.id === ORIGINAL.sample && !Object.keys(setup.icons).length;
  const shown = SCENES.filter((one) => !group || one.group === group);

  if (scene) {
    // Goes through the ones that were listed, unless this one was not among them.
    const line = shown.includes(scene) ? shown : SCENES;
    const step = (by: number) => {
      const next = line[(line.indexOf(scene) + by + line.length) % line.length];
      history.replaceState(null, "", urlOf(next));
      setScene(next);
    };
    return (
      <OpenScene
        key={scene.id}
        scene={scene}
        setup={setup}
        samples={samples}
        sample={sample}
        onChange={change}
        onStep={step}
        onClose={() => {
          history.pushState(null, "", urlOf(null));
          setScene(null);
        }}
      />
    );
  }

  return (
    <main className="flex h-dvh flex-col bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100">
      <MakerHeader page="examples" onPage={onPage}>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" disabled={original} onClick={() => change(ORIGINAL)}>
            Reset
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => change(randomSetup(shown, setup, samples))}
          >
            <Shuffle aria-hidden />
            Randomize
          </Button>
          <DarkButton dark={setup.dark} onChange={(dark) => change({ dark })} />
        </div>
      </MakerHeader>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[1160px] px-4 pb-10 pt-1 lg:px-6">
          <Segments
            label="Show"
            value={group}
            options={[
              { value: null, label: "All" },
              ...GROUPS.map(({ id, label }) => ({ value: id, label })),
            ]}
            onPick={setGroup}
          />
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 xl:grid-cols-4">
            {shown.map((one) => (
              <li key={one.id} className="group relative">
                <div
                  aria-hidden
                  inert
                  className="aspect-[4/3] overflow-hidden rounded-2xl bg-stone-100 ring-1 ring-black/5 dark:bg-stone-950 dark:ring-white/10"
                >
                  <Frame
                    title={one.name}
                    width={(one.size ?? THUMBNAIL)[0]}
                    height={(one.size ?? THUMBNAIL)[1]}
                    fill={!one.size || one.size[0] * 3 === one.size[1] * 4}
                    dark={setup.dark}
                    className={cn(one.size && "rounded-lg")}
                  >
                    {one.render({ sample, icons: iconsOf(one, setup), inline: setup.inline })}
                  </Frame>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    history.pushState(null, "", urlOf(one));
                    setScene(one);
                  }}
                  className="mt-2 w-full truncate rounded-md text-center text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-2xl after:content-[''] hover:after:bg-stone-900/5 focus-visible:after:ring-2 focus-visible:after:ring-[var(--color-blue)] dark:hover:after:bg-white/5"
                >
                  {one.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}

/** Shows which of two views is on. A click changes to the other. */
const ViewButton = ({
  other,
  icon: Icon,
  onSwitch,
}: {
  /** The view a click changes to. */
  other: string;
  icon: typeof Sun;
  onSwitch: () => void;
}) => (
  <ColorTip name={`Switch to ${other}`}>
    <Button size="icon" variant="ghost" aria-label={`Switch to ${other}`} onClick={onSwitch}>
      <Icon aria-hidden />
    </Button>
  </ColorTip>
);

const DarkButton = ({ dark, onChange }: { dark: boolean; onChange: (dark: boolean) => void }) => (
  <ViewButton
    other={dark ? "light" : "dark"}
    icon={dark ? Moon : Sun}
    onSwitch={() => onChange(!dark)}
  />
);

/** One example at full size, with what it can be tried with beside it. */
function OpenScene({
  scene,
  setup,
  samples,
  sample,
  onChange,
  onStep,
  onClose,
}: {
  scene: Scene;
  setup: Setup;
  samples: Sample[];
  sample: Sample;
  onChange: (update: Partial<Setup>) => void;
  onStep: (by: number) => void;
  onClose: () => void;
}) {
  const [slot, setSlot] = useState(0);
  const icons = iconsOf(scene, setup);
  const [width, height] = scene.size ?? SCREENS[setup.screen];
  const phone = setup.screen === "phone";

  const keys = useRef({ onStep, onClose });
  useEffect(() => {
    keys.current = { onStep, onClose };
  });
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (isTyping(event) || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Escape") keys.current.onClose();
      if (event.key === "ArrowLeft") keys.current.onStep(-1);
      if (event.key === "ArrowRight") keys.current.onStep(1);
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, []);

  const swap = (icon: string) => {
    const next = icons.map((current, index) => (index === slot ? icon : current));
    onChange({ icons: { ...setup.icons, [scene.id]: next } });
  };
  const reset = () => {
    const rest = { ...setup.icons };
    delete rest[scene.id];
    onChange({ icons: rest });
  };

  return (
    <main className="flex h-dvh flex-col bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100">
      <header className="flex h-14 shrink-0 items-center gap-2 px-2 lg:px-3">
        <h1 className="sr-only">{scene.name}</h1>
        <Breadcrumb home="Examples" onHome={onClose}>
          <span aria-current="page" className="truncate px-2 font-medium">
            {scene.name}
          </span>
        </Breadcrumb>
        {!scene.size && (
          <ViewButton
            other={phone ? "desktop" : "phone"}
            icon={phone ? Smartphone : Monitor}
            onSwitch={() => onChange({ screen: phone ? "desktop" : "phone" })}
          />
        )}
        <DarkButton dark={setup.dark} onChange={(dark) => onChange({ dark })} />
        <Button
          size="icon"
          variant="ghost"
          aria-label="Previous example"
          onClick={() => onStep(-1)}
        >
          <AltArrowLeft aria-hidden />
        </Button>
        <Button size="icon" variant="ghost" aria-label="Next example" onClick={() => onStep(1)}>
          <AltArrowRight aria-hidden />
        </Button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section
          aria-label="Preview"
          className="relative mx-2 h-[55%] shrink-0 rounded-2xl bg-stone-100 p-4 lg:mb-3 lg:ml-3 lg:mr-0 lg:h-auto lg:min-w-0 lg:flex-1 lg:p-8 dark:bg-stone-950"
        >
          <Frame
            // Starts from the top on another size of screen.
            key={`${width}x${height}`}
            title={scene.name}
            width={width}
            height={height}
            dark={setup.dark}
            className="rounded-2xl shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_12px_32px_rgb(0_0_0/0.1)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]"
          >
            {scene.render({ sample, icons, inline: setup.inline })}
          </Frame>
        </section>

        <aside
          aria-label="Try it with"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 lg:w-[360px] lg:flex-none lg:pt-1"
        >
          <p className="mb-5 text-sm text-stone-500 dark:text-stone-400">
            {scene.idea
              ? "An idea to try out. The app doesn’t look like this yet."
              : scene.icons
                ? "Swap the icons to see others in their place."
                : "Built from the app’s own components."}
          </p>
          <Button
            variant="outline"
            className="mb-5 w-full"
            onClick={() => onChange(randomSetup([scene], setup, samples))}
          >
            <Shuffle aria-hidden />
            Randomize {scene.recipe ? "recipe" : icons.length > 1 ? "icons" : "icon"}
          </Button>
          {scene.directions && (
            <label className="mb-5 flex min-h-11 items-center justify-between gap-4 text-sm font-medium">
              Icons inline with directions
              <Switch checked={setup.inline} onCheckedChange={(inline) => onChange({ inline })} />
            </label>
          )}
          {scene.recipe && (
            <Section title="Recipe">
              <Tiles>
                {samples.map(({ id, label, icon }) => (
                  <IconChoice
                    key={id}
                    icon={icon}
                    label={label}
                    selected={id === sample.id}
                    onPick={() => onChange({ sample: id })}
                  />
                ))}
              </Tiles>
            </Section>
          )}
          {icons.length > 0 && (
            <>
              <Section
                title={icons.length > 1 ? "Icon to swap" : "Icon"}
                action={
                  setup.icons[scene.id] && (
                    <Button size="xs" variant="ghost" onClick={reset}>
                      Reset
                    </Button>
                  )
                }
              >
                {icons.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {icons.map((icon, index) => (
                      <button
                        key={index}
                        type="button"
                        aria-label={`Icon ${index + 1}: ${nameOf(icon)}`}
                        aria-pressed={index === slot}
                        onClick={() => setSlot(index)}
                        className={cn("rounded-xl p-2", choice(index === slot))}
                      >
                        <IconImage icon={icon} />
                      </button>
                    ))}
                  </div>
                )}
              </Section>
              <IconPicker value={icons[slot]} onPick={swap} />
            </>
          )}
        </aside>
      </div>
    </main>
  );
}

const nameOf = (icon: string) => STARTERS.find(({ from }) => from === icon)?.name ?? icon;

const IconImage = ({ icon }: { icon: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`/assets/illustrations/${icon}.svg`}
    alt=""
    width={96}
    height={96}
    loading="lazy"
    className="aspect-square h-auto w-full max-w-20"
  />
);

function IconChoice({
  icon,
  label,
  selected,
  onPick,
}: {
  icon: string;
  label: string;
  selected: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      title={label}
      onClick={onPick}
      className={cn("flex min-w-0 flex-col items-center rounded-xl p-2", choice(selected))}
    >
      <IconImage icon={icon} />
      <span
        className={cn(
          "mt-1 w-full truncate text-center text-xs font-medium",
          selected ? "text-sky-700 dark:text-sky-300" : "text-stone-600 dark:text-stone-300"
        )}
      >
        {label}
      </span>
    </button>
  );
}

function IconPicker({ value, onPick }: { value: string; onPick: (icon: string) => void }) {
  const [search, setSearch] = useState("");
  const wanted = useDeferredValue(search.trim().toLowerCase());
  const found = STARTERS.filter(({ name }) => name.toLowerCase().includes(wanted));
  return (
    <>
      <Input
        type="search"
        aria-label="Find an icon"
        placeholder="Find an icon"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="mb-3"
      />
      <Tiles>
        {found.map(({ from, name }) => (
          <IconChoice
            key={from}
            icon={from}
            label={name}
            selected={from === value}
            onPick={() => onPick(from)}
          />
        ))}
      </Tiles>
      {!found.length && (
        <p className="py-6 text-center text-sm text-stone-500 dark:text-stone-400">
          No icon is called that.
        </p>
      )}
    </>
  );
}
