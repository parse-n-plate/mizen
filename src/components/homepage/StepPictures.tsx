import type { ReactNode } from "react";
import { BRAND_ICONS_BY_ID, type BrandIconId } from "@/lib/brand-icons";
import { illustration } from "@/lib/dish-pictures";

/** One picture per direction, put together from Mizen's own kitchen illustrations. */

type ArtProps = { x: number; y: number; h: number; turn?: number };

/** A tool, by brand icon, or a food, by illustration. */
function Art({ icon, food, x, y, h, turn = 0 }: ArtProps & { icon?: BrandIconId; food?: string }) {
  const { src, aspect } = icon
    ? BRAND_ICONS_BY_ID[icon]
    : { src: illustration(food ?? ""), aspect: 1 };
  const w = h * aspect;
  return (
    <image
      href={src}
      x={x - w / 2}
      y={y - h / 2}
      width={w}
      height={h}
      transform={`rotate(${turn} ${x} ${y})`}
    />
  );
}

function Scene({ ground, children }: { ground: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" className="hd-step__art">
      <rect width="240" height="150" fill={ground} />
      {children}
    </svg>
  );
}

const SLICES = [
  [92, 66],
  [108, 78],
  [92, 88],
  [110, 98],
];

export function SlicePicture() {
  return (
    <Scene ground="#d9efe3">
      <Art food="garlic" x={36} y={112} h={50} turn={-10} />
      <Art icon="cutting-board" x={112} y={77} h={128} turn={4} />
      {SLICES.map(([x, y], index) => (
        <path
          key={index}
          d="M0-8 7.5 6H-7.5Z"
          transform={`translate(${x} ${y}) rotate(${index * 38 - 20})`}
          fill="#fff6dc"
          stroke="#fff6dc"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      ))}
      <Art icon="knife" x={160} y={76} h={118} turn={-8} />
    </Scene>
  );
}
