"use client";

import dynamic from "next/dynamic";

/** Browser only: the maker opens with the draft saved on this device. */
export const IllustrationMakerLoader = dynamic(() => import("./IllustrationMaker"), {
  ssr: false,
  loading: () => <div className="min-h-dvh bg-stone-50 dark:bg-stone-950" />,
});
