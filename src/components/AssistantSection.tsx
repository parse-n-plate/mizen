"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ASSISTANT_COPY, MIZEN_SELF_HOST_GUIDE_URL } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/**
 * Draft: using saved recipes with an AI assistant. Keep this off in production
 * until the MCP server ships; it only reaches libraries on self-hosted copies.
 */
export function AssistantSection({
  className,
  headingClassName,
}: {
  className?: string;
  headingClassName?: string;
}) {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const example = ASSISTANT_COPY.examples[active];
  return (
    <section aria-labelledby="assistant-heading" className={cn("py-20 sm:py-28", className)}>
      <div className="mx-auto grid max-w-[960px] items-center gap-12 md:grid-cols-2 md:gap-16">
        <div className="text-center md:text-left">
          <span className="inline-flex rounded-full bg-[#dff1fe] px-2.5 py-0.5 font-sans text-sm font-medium text-[#0b5c91] dark:bg-[#0b3a5a] dark:text-[#b9e2fd]">
            New
          </span>
          <h2 id="assistant-heading" className={cn(headingClassName, "mt-4 md:text-left")}>
            {ASSISTANT_COPY.heading}
          </h2>
          <p className="mx-auto mt-5 max-w-[26rem] text-balance font-sans text-[17px] leading-7 text-stone-500 md:mx-0 dark:text-stone-400">
            {ASSISTANT_COPY.body}
          </p>
          <p className="mx-auto mt-4 max-w-[26rem] text-balance font-sans text-[15px] leading-6 text-stone-500 md:mx-0 dark:text-stone-400">
            {ASSISTANT_COPY.requirement}{" "}
            <a
              href={MIZEN_SELF_HOST_GUIDE_URL}
              className="text-stone-800 underline underline-offset-4 dark:text-stone-200"
            >
              {ASSISTANT_COPY.requirementLink}
            </a>
          </p>
        </div>

        <div className="rounded-2xl bg-stone-100 p-4 font-sans text-[15px] leading-6 sm:p-6 dark:bg-stone-900/60">
          <div aria-live="polite" className="h-[272px]">
            <motion.div
              key={active}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className="flex flex-col gap-3"
            >
              <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-stone-800 px-4 py-2.5 text-[#fafaf9] dark:bg-stone-700">
                <span className="sr-only">You: </span>
                {example.ask}
              </p>
              <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-white px-4 py-3 text-stone-800 shadow-[0_0_0_1px_rgba(28,25,23,0.07)] dark:bg-stone-900 dark:text-stone-100 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.09)]">
                <span className="sr-only">Assistant: </span>
                <p>{example.reply}</p>
                <ul className="mt-3 border-t border-stone-100 pt-2 dark:border-stone-800">
                  {example.lines.map((line) => (
                    <li key={line} className="py-0.5 text-stone-500 dark:text-stone-400">
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
          <div role="group" aria-label="Things to ask" className="mt-4 flex flex-wrap gap-2">
            {ASSISTANT_COPY.examples.map((item, index) => (
              <button
                key={item.label}
                type="button"
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                className={cn(
                  "min-h-10 rounded-full px-4 text-sm font-medium transition-none",
                  index === active
                    ? "bg-white text-stone-950 shadow-[0_0_0_1px_rgba(28,25,23,0.12)] dark:bg-stone-700 dark:text-stone-50"
                    : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
