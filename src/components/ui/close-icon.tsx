import type { SVGProps } from "react";

/**
 * Plain X for close, dismiss and clear buttons. Solar only ships a circled or
 * squared close, which reads as a tiny badge at small sizes, so this is drawn
 * by hand and follows the text color.
 */
export function CloseIcon({
  size = 16,
  strokeWidth = 2,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
