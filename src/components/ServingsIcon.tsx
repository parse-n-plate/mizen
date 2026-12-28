import UsersGroupRounded from "@solar-icons/react/ssr/users/UsersGroupRounded";

type ServingsIconProps = {
  className?: string;
};

/** Two-person icon used wherever servings are shown (matches the recipe toolbar control). */
export function ServingsIcon({ className }: ServingsIconProps) {
  return <UsersGroupRounded className={className} aria-hidden="true" />;
}
