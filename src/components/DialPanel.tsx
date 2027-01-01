"use client";

import { DialRoot } from "dialkit";
import "dialkit/styles.css";

/** Bottom left, because Agentation's button sits in the bottom right. */
export default function DialPanel() {
  // DevTools decides when this loads. productionEnabled keeps the panel on preview builds,
  // where NODE_ENV is "production" and DialKit 3 would hide it.
  return <DialRoot position="bottom-left" productionEnabled />;
}
