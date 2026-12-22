"use client";

import * as React from "react";
import { useState, useRef, useEffect, useTransition, useCallback } from "react";
import CloseCircle from "@solar-icons/react/csr/ui/CloseCircle";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ServingsIcon } from "@/components/ServingsIcon";

interface ServingsAdjusterProps {
  servings: number;
  originalServings: number;
  onServingsChange: (servings: number) => void;
  isOpen: boolean;
  panelClassName?: string;
  /** Render the card in place. Floating parents own open state and motion. */
  embedded?: boolean;
}

export function ServingsAdjuster({
  servings,
  originalServings,
  onServingsChange,
  isOpen,
  panelClassName,
  embedded = false,
}: ServingsAdjusterProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragValue, setDragValue] = useState<number | null>(null);
  const lastDragValueRef = useRef<number | null>(null);
  const [, startTransition] = useTransition();
  const [inputValue, setInputValue] = useState<string>(String(servings));
  const [isEditingInput, setIsEditingInput] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const sliderMin = Math.max(1, Math.min(originalServings - 5, servings));
  const sliderMax = Math.max(originalServings + 5, servings);
  const displayedValue = dragValue ?? servings;

  const sliderRange = sliderMax - sliderMin;
  const percentage =
    sliderRange > 0
      ? Math.max(0, Math.min(100, ((displayedValue - sliderMin) / sliderRange) * 100))
      : 50;

  const hasChanged = Math.round(displayedValue) !== originalServings;
  const roundedDisplay = Math.round(displayedValue);

  const inputDisplayValue = isEditingInput || isDragging ? inputValue : String(servings);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "" || /^\d+$/.test(value)) {
      const numValue = parseInt(value, 10);
      if (value === "" || (numValue >= 1 && numValue <= 99)) {
        setInputValue(value);
        if (!isNaN(numValue) && numValue >= 1) {
          setDragValue(null);
          onServingsChange(numValue);
        }
      }
    }
  };

  const handleInputBlur = () => {
    setIsEditingInput(false);
    const numValue = parseInt(inputValue, 10);
    if (isNaN(numValue) || numValue < 1) {
      setInputValue(String(servings));
    } else {
      onServingsChange(numValue);
    }
  };

  const handleReset = () => {
    setIsEditingInput(false);
    setDragValue(null);
    onServingsChange(originalServings);
    setInputValue(String(originalServings));
  };

  const updateFromPosition = useCallback(
    (clientX: number) => {
      if (!sliderRef.current) return;
      const rect = sliderRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
      const newValue = Math.round(sliderMin + (percent / 100) * sliderRange);
      const clamped = Math.max(sliderMin, Math.min(sliderMax, newValue));

      if (lastDragValueRef.current === clamped) return;
      lastDragValueRef.current = clamped;
      setDragValue(clamped);
      setIsEditingInput(false);
      setInputValue(String(clamped));
      startTransition(() => onServingsChange(clamped));
    },
    [onServingsChange, sliderMin, sliderMax, sliderRange, startTransition]
  );

  const nudgeServings = useCallback(
    (delta: number) => {
      const next = Math.max(sliderMin, Math.min(sliderMax, roundedDisplay + delta));
      setDragValue(null);
      setInputValue(String(next));
      onServingsChange(next);
    },
    [onServingsChange, roundedDisplay, sliderMax, sliderMin]
  );

  const handleSliderKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowLeft":
      case "ArrowDown":
        e.preventDefault();
        nudgeServings(-1);
        break;
      case "ArrowRight":
      case "ArrowUp":
        e.preventDefault();
        nudgeServings(1);
        break;
      case "Home":
        e.preventDefault();
        setDragValue(null);
        onServingsChange(sliderMin);
        setInputValue(String(sliderMin));
        break;
      case "End":
        e.preventDefault();
        setDragValue(null);
        onServingsChange(sliderMax);
        setInputValue(String(sliderMax));
        break;
      default:
        break;
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    updateFromPosition(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(true);
    updateFromPosition(e.touches[0].clientX);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => updateFromPosition(e.clientX);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      e.preventDefault();
      updateFromPosition(e.touches[0].clientX);
    };
    const handleEnd = () => {
      setIsDragging(false);
      lastDragValueRef.current = null;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleEnd);
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleEnd);
    window.addEventListener("touchcancel", handleEnd);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleEnd);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleEnd);
      window.removeEventListener("touchcancel", handleEnd);
    };
  }, [isDragging, updateFromPosition]);

  const panel = (
    <div
      className={`${embedded ? "w-full" : "mt-2 max-w-md"} rounded-2xl border border-stone-100 bg-white px-4 py-3 shadow-[var(--shadow-soft)] dark:border-stone-800 dark:bg-stone-900 ${panelClassName ?? ""}`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`relative flex items-center gap-1.5 rounded-lg pl-3 py-1.5 border focus-within:outline focus-within:outline-1 transition-[padding] duration-150 ${hasChanged ? "pr-8 bg-[var(--color-blue)]/5 border-[var(--color-blue)]/25 focus-within:border-[var(--color-blue)] focus-within:outline-[var(--color-blue)]" : "pr-3 bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 focus-within:border-primary focus-within:outline-primary"}`}
        >
          <span
            className={`flex items-center justify-center w-4 h-4 ${hasChanged ? "text-[var(--color-blue)]" : "text-stone-500 dark:text-stone-400"}`}
          >
            <ServingsIcon className="w-4 h-4" />
          </span>
          <span
            className={`text-[13px] whitespace-nowrap flex items-center gap-0.5 ${hasChanged ? "text-[var(--color-blue)]" : "text-stone-500 dark:text-stone-400"}`}
          >
            Serves
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={inputDisplayValue}
              onChange={handleInputChange}
              onFocus={() => setIsEditingInput(true)}
              onBlur={handleInputBlur}
              className={`w-[3ch] text-base pointer-fine:text-[13px] font-semibold tabular-nums bg-transparent border-none outline-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${hasChanged ? "text-[var(--color-blue)]" : "text-stone-800 dark:text-stone-200 focus:text-primary"}`}
              aria-label="Number of servings"
            />
          </span>

          <AnimatePresence>
            {hasChanged && (
              <motion.button
                key="reset"
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={
                  shouldReduceMotion ? { duration: 0 } : { duration: 0.15, ease: "easeOut" }
                }
                onClick={handleReset}
                className="absolute top-0 bottom-0 right-1.5 my-auto flex items-center justify-center w-5 h-5 rounded-full after:absolute after:-inset-3 after:content-[''] text-stone-400 dark:text-stone-500 hover:text-stone-600 dark:hover:text-stone-300 cursor-pointer"
                aria-label="Reset to original servings"
                type="button"
              >
                <CloseCircle className="w-3.5 h-3.5" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div
          ref={sliderRef}
          role="slider"
          tabIndex={0}
          aria-label="Adjust servings"
          aria-valuemin={sliderMin}
          aria-valuemax={sliderMax}
          aria-valuenow={roundedDisplay}
          aria-valuetext={`${roundedDisplay} servings`}
          className="flex-1 relative h-7 flex items-center cursor-pointer select-none"
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onKeyDown={handleSliderKeyDown}
        >
          <div className="w-full h-[5px] bg-stone-200 dark:bg-stone-700 rounded-full relative overflow-hidden">
            <div
              className={`h-full rounded-full ${hasChanged ? "bg-[var(--color-blue)]" : "bg-primary"}`}
              style={{
                width: `${percentage}%`,
                transition: isDragging ? "none" : "width 50ms ease-out",
              }}
            />
          </div>
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 cursor-grab active:cursor-grabbing z-[1]"
            style={{
              left: `${percentage}%`,
              transition: isDragging ? "none" : "left 50ms ease-out",
            }}
          >
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <circle
                cx="14"
                cy="14"
                r="11"
                fill={hasChanged ? "var(--color-blue)" : "var(--primary)"}
              />
              <circle
                cx="14"
                cy="14"
                r="9.5"
                fill={hasChanged ? "var(--color-blue)" : "var(--primary)"}
                stroke="white"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </div>
      </div>

      {hasChanged && (
        <p className="text-[12px] text-[var(--color-blue)] mt-1">
          Recipe originally serves {originalServings}
        </p>
      )}
    </div>
  );

  if (embedded) {
    return isOpen ? panel : null;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={
            shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: [0.23, 1, 0.32, 1] }
          }
          className="print:hidden overflow-visible"
        >
          {panel}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
