"use client";

import type { ParsedRecipe } from "@/lib/types";
import { formatTime } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Flag from "@solar-icons/react/csr/ui/Flag";
import Ruler from "@solar-icons/react/csr/tools/Ruler";
import Gallery from "@solar-icons/react/csr/video/Gallery";
import Copy from "@solar-icons/react/csr/ui/Copy";
import MenuDots from "@solar-icons/react/csr/ui/MenuDots";
import Pen from "@solar-icons/react/csr/messages/Pen";
import PrinterMinimalistic from "@solar-icons/react/csr/devices/PrinterMinimalistic";
import Share from "@solar-icons/react/csr/ui/Share";
import TrashBinMinimalistic from "@solar-icons/react/csr/ui/TrashBinMinimalistic";

export type RecipeTabValue = "prep" | "cook";
export type RecipeUnitSystem = "original" | "metric" | "imperial";

interface RecipeDesktopTabsBarProps {
  recipe: ParsedRecipe;
  activeTab: RecipeTabValue;
  onTabChange: (tab: RecipeTabValue) => void;
  isConverted: boolean;
  recipeUnitSystem: "metric" | "imperial";
  unitSystem: RecipeUnitSystem;
  onUnitSystemChange: (unitSystem: RecipeUnitSystem) => void;
  copied: boolean;
  onCopyRecipe: () => void;
  onShare: () => void;
  onPrint?: () => void;
  onDelete?: (event: Event) => void;
  onEdit?: () => void;
  onReport?: () => void;
  showReport?: boolean;
  hasStepImages?: boolean;
  showStepImages?: boolean;
  onShowStepImagesChange?: (show: boolean) => void;
}

export function RecipeDesktopTabsBar({
  recipe,
  activeTab,
  onTabChange,
  isConverted,
  recipeUnitSystem,
  unitSystem,
  onUnitSystemChange,
  copied,
  onCopyRecipe,
  onShare,
  onPrint,
  onDelete,
  onEdit,
  onReport,
  showReport = false,
  hasStepImages = false,
  showStepImages = true,
  onShowStepImagesChange,
}: RecipeDesktopTabsBarProps) {
  return (
    <div className="group/tabs hidden w-full items-end gap-0 md:flex">
      <div role="tablist" aria-label="Recipe sections" className="contents">
        <button
          onClick={() => onTabChange("prep")}
          type="button"
          role="tab"
          aria-selected={activeTab === "prep"}
          className="folder-tab-trigger press-scale h-12 px-10 font-sans text-[15px] font-medium"
          data-state={activeTab === "prep" ? "active" : "inactive"}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/illustrations/knife.svg"
            alt=""
            width={24}
            height={24}
            className="tab-icon-prep h-6 w-6"
          />
          Prep
          {recipe.prepTimeMinutes ? (
            <span className="ml-1.5 font-normal text-stone-400 dark:text-stone-500">
              {formatTime(recipe.prepTimeMinutes)}
            </span>
          ) : null}
        </button>
        <button
          onClick={() => onTabChange("cook")}
          type="button"
          role="tab"
          aria-selected={activeTab === "cook"}
          className="folder-tab-trigger press-scale h-12 px-10 font-sans text-[15px] font-medium"
          data-state={activeTab === "cook" ? "active" : "inactive"}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/illustrations/frying-pan.svg"
            alt=""
            width={24}
            height={24}
            className="tab-icon-cook h-6 w-6"
          />
          Cook
          {recipe.cookTimeMinutes ? (
            <span className="ml-1.5 font-normal text-stone-400 dark:text-stone-500">
              {formatTime(recipe.cookTimeMinutes)}
            </span>
          ) : null}
        </button>
      </div>

      <div className="ml-auto flex items-center gap-1 pb-2">
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Convert units"
                  className={`press-scale inline-flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-100 ${
                    isConverted
                      ? "border border-[var(--color-blue)]/15 bg-[var(--color-blue-light)] text-[var(--color-blue)]"
                      : "text-stone-400 hover:bg-stone-100 hover:text-stone-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-300"
                  }`}
                >
                  <Ruler size={16} weight={isConverted ? "Bold" : undefined} />
                </button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>Convert units</TooltipContent>
          </Tooltip>
          <DropdownMenuContent
            align="end"
            className="w-[244px] rounded-lg border-stone-200 bg-white p-1.5 shadow-[0_10px_24px_rgba(44,42,37,0.12)] dark:border-stone-700 dark:bg-stone-900"
          >
            <DropdownMenuRadioGroup
              value={unitSystem}
              onValueChange={(value) => onUnitSystemChange(value as RecipeUnitSystem)}
            >
              <DropdownMenuRadioItem
                value="original"
                className="h-[38px] text-stone-700 dark:text-stone-300"
              >
                <span className="min-w-0 flex-1 truncate">
                  Original ({recipeUnitSystem === "metric" ? "Metric" : "Imperial"})
                </span>
                <span className="shrink-0 text-xs font-normal text-stone-500 dark:text-stone-400">
                  source
                </span>
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                value="metric"
                className="h-9 text-stone-700 dark:text-stone-300"
              >
                <span className="min-w-0 flex-1 truncate">Metric</span>
                <span className="shrink-0 text-xs font-normal text-stone-500 dark:text-stone-400">
                  g / ml
                </span>
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                value="imperial"
                className="h-9 text-stone-700 dark:text-stone-300"
              >
                <span className="min-w-0 flex-1 truncate">Imperial</span>
                <span className="shrink-0 text-xs font-normal text-stone-500 dark:text-stone-400">
                  oz / cup
                </span>
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onCopyRecipe}
              aria-label="Copy recipe for an AI chat"
              className="press-scale inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 transition-transform duration-100 hover:bg-stone-100 hover:text-stone-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-300"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent>{copied ? "Copied!" : "Copy recipe"}</TooltipContent>
        </Tooltip>

        {showReport && onReport && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onReport}
                aria-label="Report recipe"
                className="press-scale inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 transition-transform duration-100 hover:bg-stone-100 hover:text-stone-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-300"
              >
                <Flag size={16} aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Report recipe</TooltipContent>
          </Tooltip>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="More actions"
              className="press-scale inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 transition-transform duration-100 hover:bg-stone-100 hover:text-stone-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-300"
            >
              <MenuDots className="h-4 w-4" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="top"
            className="border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-900"
          >
            {onEdit && (
              <DropdownMenuItem
                onSelect={onEdit}
                className="text-stone-700 focus:bg-stone-100 focus:text-stone-900 dark:text-stone-300 dark:focus:bg-stone-800 dark:focus:text-stone-50"
              >
                Edit
                <Pen className="ml-auto h-4 w-4" aria-hidden="true" />
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onSelect={() => (onPrint ? onPrint() : window.print())}
              className="text-stone-700 focus:bg-stone-100 focus:text-stone-900 dark:text-stone-300 dark:focus:bg-stone-800 dark:focus:text-stone-50"
            >
              Print
              <PrinterMinimalistic className="ml-auto h-4 w-4" aria-hidden="true" />
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={onShare}
              className="text-stone-700 focus:bg-stone-100 focus:text-stone-900 dark:text-stone-300 dark:focus:bg-stone-800 dark:focus:text-stone-50"
            >
              Share
              <Share className="ml-auto h-4 w-4" aria-hidden="true" />
            </DropdownMenuItem>
            {hasStepImages && onShowStepImagesChange && (
              <DropdownMenuItem
                onSelect={() => onShowStepImagesChange(!showStepImages)}
                className="text-stone-700 focus:bg-stone-100 focus:text-stone-900 dark:text-stone-300 dark:focus:bg-stone-800 dark:focus:text-stone-50"
              >
                {showStepImages ? "Hide photos" : "Show photos"}
                <Gallery className="ml-auto h-4 w-4" />
              </DropdownMenuItem>
            )}
            {onDelete && (
              <>
                <DropdownMenuSeparator className="bg-stone-200 dark:bg-stone-700" />
                <DropdownMenuItem
                  onSelect={onDelete}
                  className="text-stone-700 focus:bg-stone-100 focus:text-red-600 dark:text-stone-300 dark:focus:bg-stone-800 dark:focus:text-red-400"
                >
                  Delete
                  <TrashBinMinimalistic
                    className="ml-auto h-4 w-4 text-red-500 dark:text-red-400"
                    aria-hidden="true"
                  />
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
