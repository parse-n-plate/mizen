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

export function BoilPicture() {
  return (
    <Scene ground="#fdeebb">
      {/* The noodles stand in the pan: they end at the water, inside the front rim. */}
      <Art icon="saucepan" x={132} y={98} h={92} />
      <g stroke="#ffb91f" strokeWidth="5" strokeLinecap="round">
        <path d="M88 82 58 20" />
        <path d="M95 84 76 14" />
        <path d="M103 85 96 12" />
        <path d="M111 85 116 13" />
        <path d="M119 84 136 18" />
        <path d="M126 82 153 27" />
      </g>
    </Scene>
  );
}

/** Where the tomatoes sit in the pan. */
const SIMMERING = [
  [72, 68, 25, -10],
  [98, 60, 24, 14],
  [122, 68, 25, -18],
  [84, 82, 26, 20],
  [110, 84, 26, 6],
];

export function SimmerPicture() {
  return (
    <Scene ground="#ffdccf">
      <Art icon="pan" x={118} y={78} h={196} />
      <ellipse cx="97" cy="74" rx="46" ry="19" fill="#ff5a1f" />
      {SIMMERING.map(([x, y, h, turn]) => (
        <Art key={x} food="cherry-tomato" x={x} y={y} h={h} turn={turn} />
      ))}
    </Scene>
  );
}

export function ServePicture() {
  return (
    <Scene ground="#cfe9fc">
      <Art food="pasta-marinara" x={112} y={76} h={164} />
      <Art food="parsley" x={210} y={112} h={56} turn={18} />
    </Scene>
  );
}
