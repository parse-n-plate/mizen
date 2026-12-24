import { AssistantShot } from "@/components/AssistantShot";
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
  return (
    <section aria-labelledby="assistant-heading" className={cn("py-20 sm:py-28", className)}>
      <div className="mx-auto grid max-w-[960px] items-center gap-12 md:grid-cols-[5fr_6fr] md:gap-14">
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

        <AssistantShot className="h-[512px] rounded-2xl sm:h-[540px]" />
      </div>
    </section>
  );
}
