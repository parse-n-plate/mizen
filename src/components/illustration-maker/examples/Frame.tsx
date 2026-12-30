"use client";

import { useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

const PAGE = "<!doctype html><html lang='en'><head></head><body></body></html>";
const STYLES = "link[rel=stylesheet], style";

/** Copies the app's styles in, and resolves once they have loaded. */
function copyStyles(into: Document) {
  const copies = Array.from(document.head.querySelectorAll(STYLES), (style) =>
    into.importNode(style, true)
  );
  const before = into.head.querySelectorAll(STYLES);
  into.head.append(...copies);
  return Promise.all(
    copies.map((copy) =>
      copy instanceof HTMLStyleElement || copy.nodeName === "STYLE"
        ? null
        : new Promise((done) => {
            copy.addEventListener("load", done);
            copy.addEventListener("error", done);
          })
    )
  ).then(() => before.forEach((style) => style.remove()));
}

/** Links and menus would open outside the frame, so they do nothing in it. */
const holdBack = (event: SyntheticEvent) => {
  const target = event.target as Element;
  if (!target.closest("a, [aria-haspopup]")) return;
  if ("key" in event && event.key === "Tab") return;
  event.preventDefault();
  event.stopPropagation();
};
/** Keys pressed in the frame stay in it, so the page's own shortcuts are passed on. */
const passOn = ({ key, defaultPrevented }: KeyboardEvent) => {
  if (defaultPrevented || !["Escape", "ArrowLeft", "ArrowRight"].includes(key)) return;
  window.dispatchEvent(new KeyboardEvent("keydown", { key }));
};
const ignore = (event: SyntheticEvent) => event.stopPropagation();

/**
 * Shows app screens at a size of their own, so they lay themselves out for that
 * width rather than for the whole window. It is scaled down to fit where it is put.
 */
export function Frame({
  title,
  width,
  height,
  dark,
  fill,
  className,
  children,
}: {
  title: string;
  width: number;
  height: number;
  dark: boolean;
  /** Fills the width of its box, rather than fitting inside it. */
  fill?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const measure = new ResizeObserver(([{ contentRect }]) => {
      const across = contentRect.width / width;
      setScale(fill ? across : Math.min(1, across, contentRect.height / height));
    });
    measure.observe(box.current!);
    return () => measure.disconnect();
  }, [width, height, fill]);

  useEffect(() => {
    if (!body) return;
    const inside = body.ownerDocument;
    let gone = false;
    inside.addEventListener("keydown", passOn);
    const copy = () => copyStyles(inside).then(() => !gone && setReady(true));
    copy();
    // Styles are replaced while developing, and added when a page needs more.
    const watch = new MutationObserver((changes) => {
      const styled = changes.some(({ addedNodes }) =>
        Array.from(addedNodes).some((node) => node instanceof Element && node.matches(STYLES))
      );
      if (styled) copy();
    });
    watch.observe(document.head, { childList: true });
    return () => {
      gone = true;
      inside.removeEventListener("keydown", passOn);
      watch.disconnect();
    };
  }, [body]);

  useEffect(() => {
    body?.ownerDocument.documentElement.classList.toggle("dark", dark);
  }, [body, dark]);

  return (
    <div ref={box} className="flex size-full items-center justify-center">
      <div
        className={cn("shrink-0 overflow-hidden", className)}
        style={{ width: width * scale, height: height * scale }}
      >
        <iframe
          title={title}
          srcDoc={PAGE}
          onLoad={(event) => {
            const inside = event.currentTarget.contentDocument!.body;
            // Carries the fonts.
            inside.className = document.body.className;
            setBody(inside);
          }}
          className={cn("max-w-none origin-top-left border-0", !ready && "opacity-0")}
          style={{ width, height, transform: `scale(${scale})` }}
        />
        {body &&
          createPortal(
            <div
              className="contents"
              onClickCapture={holdBack}
              onKeyDownCapture={holdBack}
              onPointerDownCapture={holdBack}
              // Tooltips would show up outside the frame too.
              onPointerMoveCapture={ignore}
              onFocusCapture={ignore}
            >
              {children}
            </div>,
            body
          )}
      </div>
    </div>
  );
}
