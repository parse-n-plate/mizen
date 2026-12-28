import { useState } from "react";
import Shuffle from "@solar-icons/react/csr/video/Shuffle";
import { DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu";
import { PARTS, type Part } from "@/lib/illustration-maker";
import { readDraft, writeDraft } from "./draft";
import { SplitButton } from "./SplitButton";

const KEY = "mizen-illustration-randomize";
type Scope = "all" | "part";

/** Randomizes everything, or only the open part. */
export function RandomizeMenu({
  part,
  onRandomize,
}: {
  /** The open part. Left out when what is open cannot be randomized by itself. */
  part?: Part;
  onRandomize: (part?: Part) => void;
}) {
  const [scope, setScope] = useState<Scope>(() => readDraft<Scope>(KEY, () => {}) ?? "all");
  const only = scope === "part" ? part : undefined;
  const onlyLabel = part ? `Only ${PARTS[part].label.toLowerCase()}` : "Only the open part";
  return (
    <SplitButton
      label="Randomize"
      icon={<Shuffle aria-hidden />}
      title={only ? onlyLabel : "Everything"}
      variant="ghost"
      onClick={() => onRandomize(only)}
    >
      <DropdownMenuRadioGroup
        value={only ? "part" : "all"}
        onValueChange={(next) => {
          setScope(next as Scope);
          writeDraft(KEY, next);
        }}
      >
        <DropdownMenuRadioItem value="all">Everything</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="part" disabled={!part}>
          {onlyLabel}
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </SplitButton>
  );
}
