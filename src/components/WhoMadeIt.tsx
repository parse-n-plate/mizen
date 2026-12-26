import Image from "next/image";
import Link from "next/link";

const team = [
  {
    name: "Gage",
    src: "/assets/avatars/Gage_Avatar.jpg",
    href: "https://gageminamoto.com/",
  },
  {
    name: "Michelle",
    src: "/assets/avatars/Michelle_Avatar_2026.jpg",
    href: "https://www.linkedin.com/in/michelle-tran-a48a14203/",
  },
];

interface WhoMadeItProps {
  borderColor?: string;
  textClassName?: string;
  /** Replaces the default "Cooked with love by" line before the avatars. */
  label?: React.ReactNode;
}

export function WhoMadeIt({ borderColor, textClassName, label }: WhoMadeItProps) {
  const borderClass = borderColor || "border-white dark:border-stone-950";

  return (
    <div className="flex items-center gap-1.5">
      <p className={textClassName ?? "font-sans text-xs text-stone-400 dark:text-stone-500"}>
        {label ?? "Cooked with love by"}
      </p>
      <div className="flex -space-x-1.5">
        {team.map((person) => (
          <Link
            key={person.name}
            href={person.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`relative h-7 w-7 flex-shrink-0 overflow-hidden rounded-full border-[3px] transition-transform hover:scale-110 ${borderClass}`}
            aria-label={`Visit ${person.name}'s profile`}
          >
            <Image
              src={person.src}
              alt={person.name}
              width={84}
              height={84}
              className="h-full w-full rounded-full object-cover"
              draggable={false}
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
