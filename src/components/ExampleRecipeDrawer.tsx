"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Maximize from "@solar-icons/react/csr/arrows-action/Maximize";
import CloseCircle from "@solar-icons/react/csr/ui/CloseCircle";
import { BetaAuthModal } from "@/components/BetaAuthModal";
import { WaitlistRecipePreview } from "@/components/WaitlistRecipePreview";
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
import { toParsedRecipe, type ExampleRecipe } from "@/lib/example-recipes";

/**
 * The full-screen button on an example card. Its drawer shows the recipe the way
 * the app does, without leaving the page, fading out before the final step.
 */
export function ExampleRecipeDrawer({ recipe }: { recipe: ExampleRecipe }) {
  const router = useRouter();
  const { setRecipe } = useRecipe();
  const { inApp } = useAppAccess();
  const [open, setOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const needsSignIn = accountsEnabled && !inApp;

  const openInApp = () => {
    if (needsSignIn) {
      setOpen(false);
      setAuthOpen(true);
      return;
    }
    // Saves it to this browser's recipes too, like any recipe opened in the app.
    setRecipe(toParsedRecipe(recipe));
    router.push("/recipe");
  };

  return (
    <>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger
          aria-label={`View ${recipe.title}`}
          className="relative ml-auto flex size-8 shrink-0 items-center justify-center rounded-full bg-[#fff]/20 text-[#fff] outline-none transition-none after:absolute after:-inset-1.5 hover:bg-[#fff]/35 focus-visible:ring-2 focus-visible:ring-[#fff]"
        >
          <Maximize size={16} aria-hidden />
        </DrawerTrigger>
        <DrawerContent
          aria-describedby={undefined}
          className="mx-auto h-[92dvh] !max-h-[860px] w-full max-w-[760px] overflow-hidden bg-white dark:bg-stone-900"
        >
          <DrawerTitle className="sr-only">{recipe.title}</DrawerTitle>
          <DrawerClose
            aria-label="Close"
            className="absolute right-4 top-4 z-10 flex size-10 items-center justify-center rounded-full text-stone-500 outline-none transition-none hover:bg-stone-100 hover:text-stone-950 focus-visible:ring-2 focus-visible:ring-ring dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-50"
          >
            <CloseCircle size={26} aria-hidden />
          </DrawerClose>
          <div className="min-h-0 flex-1 [&_h1]:pr-12">
            <WaitlistRecipePreview
              recipe={toParsedRecipe(recipe)}
              showSourceAttachment={false}
              teaserSteps={recipe.steps.length - 1}
            />
          </div>
          <div className="flex flex-col gap-3 border-t border-stone-200 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 font-sans sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8 dark:border-stone-700">
            <div>
              <p className="text-[15px] font-semibold text-stone-950 dark:text-stone-50">
                {needsSignIn
                  ? `Sign in to see all ${recipe.steps.length} steps`
                  : `See all ${recipe.steps.length} steps in Mizen`}
              </p>
              <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">
                {needsSignIn
                  ? "We\u2019ll keep your recipes in one place."
                  : "It\u2019s free, and there\u2019s nothing to sign up for."}
              </p>
            </div>
            <Button
              onClick={openInApp}
              className="h-11 shrink-0 rounded-full bg-stone-900 px-6 text-[15px] font-semibold text-white hover:bg-stone-800 dark:bg-stone-50 dark:text-stone-900 dark:hover:bg-stone-200"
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
