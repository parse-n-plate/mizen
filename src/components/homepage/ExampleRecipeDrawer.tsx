"use client";

import { useState, type ReactNode } from "react";
import { Tabs } from "radix-ui";
import { useRouter } from "next/navigation";
import CloseCircle from "@solar-icons/react/csr/ui/CloseCircle";
import { BetaAuthModal } from "@/components/BetaAuthModal";
import { ExpandIcon } from "@/components/ExpandIcon";
import { IngredientList } from "@/components/IngredientList";
import { RecipePills } from "@/components/RecipePills";
import { StepList } from "@/components/StepList";
import { RECIPE_TABS } from "@/components/homepage/AppPictures";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useRecipe } from "@/context/RecipeContext";
import { useAppAccess } from "@/hooks/useAppAccess";
import { accountsEnabled } from "@/lib/accounts";
import { toParsedRecipe } from "@/lib/example-recipe-details";
import { cn } from "@/lib/utils";
import { formatMinutes, type ExampleRecipe } from "@/lib/example-recipes";

/**
 * The full-screen button on an example card. It stretches over the nearest positioned
 * parent, so the whole card opens its drawer; controls to keep above it need z-[2].
 */
export function ExampleRecipeDrawer({
  recipe,
  className,
}: {
  recipe: ExampleRecipe;
  /** For the button. */
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <RecipeDrawer recipe={recipe} open={open} onOpenChange={setOpen}>
      <DrawerTrigger
        aria-label={`View ${recipe.title}`}
        className={cn(
          "ml-auto flex size-8 shrink-0 items-center justify-center rounded-full bg-current/20 outline-none transition-none after:absolute after:inset-0 after:z-[1] hover:bg-current/35 focus-visible:ring-2 focus-visible:ring-current",
          className
        )}
      >
        <ExpandIcon size={16} />
      </DrawerTrigger>
    </RecipeDrawer>
  );
}

/**
 * An example recipe the way the app shows it, without leaving the page, fading out before
 * the final step.
 */
export function RecipeDrawer({
  recipe,
  open,
  onOpenChange,
  returnFocusTo,
  children,
}: {
  recipe: ExampleRecipe;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What opened it, where that isn't a trigger inside it. */
  returnFocusTo?: HTMLElement;
  /** Its trigger. */
  children?: ReactNode;
}) {
  const router = useRouter();
  const { setRecipe } = useRecipe();
  const { inApp } = useAppAccess();
  const [authOpen, setAuthOpen] = useState(false);
  const stepCount = toParsedRecipe(recipe).instructions.length;
  const needsSignIn = accountsEnabled && !inApp;

  const openInApp = () => {
    if (needsSignIn) {
      onOpenChange(false);
      setAuthOpen(true);
      return;
    }
    // Saves it to this browser's recipes too, like any recipe opened in the app.
    setRecipe(toParsedRecipe(recipe));
    router.push("/recipe");
  };

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        {children}
        <DrawerContent
          aria-describedby={undefined}
          onCloseAutoFocus={() => returnFocusTo?.focus({ preventScroll: true })}
          className="mx-auto h-[92dvh] !max-h-[860px] w-full max-w-[760px] overflow-hidden bg-white"
        >
          <DrawerTitle className="sr-only">{recipe.title}</DrawerTitle>
          <DrawerClose
            aria-label="Close"
            className="absolute right-4 top-4 z-10 flex size-10 items-center justify-center rounded-full text-stone-500 outline-none transition-none hover:bg-stone-100 hover:text-stone-950 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CloseCircle size={26} aria-hidden />
          </DrawerClose>
          <RecipePreview recipe={recipe} />
          <div className="flex flex-col gap-3 border-t border-stone-200 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 font-sans sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8">
            <div>
              <p className="text-[15px] font-semibold text-stone-950">
                {needsSignIn
                  ? `Sign in to see all ${stepCount} steps`
                  : `See all ${stepCount} steps in Mizen`}
              </p>
              <p className="mt-0.5 text-sm text-stone-500">
                {needsSignIn
                  ? "We\u2019ll keep your recipes in one place."
                  : "It\u2019s free, and there\u2019s nothing to sign up for."}
              </p>
            </div>
            <Button
              onClick={openInApp}
              className="h-11 shrink-0 rounded-full bg-stone-900 px-6 text-[15px] font-semibold text-white hover:bg-stone-800"
            >
              {needsSignIn ? "Sign in" : "Open full recipe"}
            </Button>
          </div>
        </DrawerContent>
      </Drawer>
      {accountsEnabled && <BetaAuthModal open={authOpen} onOpenChange={setAuthOpen} />}
    </>
  );
}

/** The recipe as the app lays it out, with the last step left for the app. */
function RecipePreview({ recipe }: { recipe: ExampleRecipe }) {
  const { ingredients, instructions, prepTimeMinutes, cookTimeMinutes } = toParsedRecipe(recipe);
  const minutes = { prep: prepTimeMinutes, cook: cookTimeMinutes };
  return (
    <Tabs.Root defaultValue="prep" className="flex min-h-0 flex-1 flex-col">
      {/* The tabs sit beside the title where there's room, under the close button. */}
      <div className="border-b border-stone-200 px-5 pt-4 sm:flex sm:items-end sm:justify-between sm:gap-6 sm:px-8">
        <div className="min-w-0 pb-5">
          <p
            aria-hidden
            className="pr-12 font-serif text-[28px] font-semibold leading-tight tracking-[-0.01em] text-stone-950 sm:pr-0 sm:text-[32px]"
          >
            {recipe.title}
          </p>
          <RecipePills recipe={recipe} className="mt-2.5" />
        </div>
        <Tabs.List aria-label={recipe.title} className="flex shrink-0 items-end">
          {RECIPE_TABS.map(({ id, label, icon }) => (
            <Tabs.Trigger
              key={id}
              value={id}
              className="folder-tab-trigger -mb-px h-12 !px-5 font-sans text-[15px] font-medium sm:!px-6"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" src={icon} draggable={false} className="size-6" />
              {label}
              <span className="font-normal text-stone-500">
                {formatMinutes(minutes[id as keyof typeof minutes] ?? 0)}
              </span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-5 sm:px-8">
        <Tabs.Content value="prep" tabIndex={-1} className="outline-none">
          <IngredientList groups={ingredients} />
        </Tabs.Content>
        <Tabs.Content value="cook" tabIndex={-1} className="outline-none">
          <div className="[mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
            <StepList steps={instructions.slice(0, -1)} />
          </div>
        </Tabs.Content>
      </div>
    </Tabs.Root>
  );
}
