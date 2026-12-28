import type { ReactNode } from "react";
import { BRAND_ICONS_BY_ID, type BrandIconId } from "@/lib/brand-icons";

/** One picture per direction, put together from Mizen's own kitchen illustrations. */

function Art({
  icon,
  x,
  y,
  h,
  turn = 0,
}: {
  icon: BrandIconId;
  x: number;
  y: number;
  h: number;
  turn?: number;
}) {
  const { src, aspect } = BRAND_ICONS_BY_ID[icon];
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

export function SimmerPicture() {
  return (
    <Scene ground="#ffdccf">
      <Art icon="skillet-eggs" x={112} y={78} h={122} />
      <Art icon="tomato" x={196} y={106} h={58} turn={12} />
    </Scene>
  );
}

export function ServePicture({ ground = "#cfe9fc" }: { ground?: string }) {
  return (
    <Scene ground={ground}>
      <Art icon="plate" x={120} y={86} h={108} />
      <g fill="none" stroke="#ffb91f" strokeWidth="6.5" strokeLinecap="round">
        <path d="M74 88c4-22 88-26 94-2s-82 26-88 6 66-24 74-6-54 20-58 6 40-14 44-2" />
        <path d="M82 76c14-22 66-22 78 0" stroke="#ffc94a" />
        <path d="M80 100c18 14 64 14 80-2" stroke="#ffc94a" />
      </g>
      <g fill="#ff3d0a">
        <circle cx="98" cy="80" r="8.5" />
        <circle cx="140" cy="76" r="8.5" />
        <circle cx="122" cy="98" r="8.5" />
      </g>
      <g fill="#4a9a0c">
        <rect x="114" y="68" width="8" height="8" rx="2" transform="rotate(40 118 72)" />
        <rect x="144" y="91" width="8" height="8" rx="2" transform="rotate(20 148 95)" />
        <rect x="90" y="95" width="8" height="8" rx="2" transform="rotate(60 94 99)" />
      </g>
    </Scene>
  );
}
