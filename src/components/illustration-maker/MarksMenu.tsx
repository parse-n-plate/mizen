import { useState } from "react";
import { toast } from "sonner";
import {
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { readDraft, writeDraft } from "./draft";
import { marksText, writeMarks, type AllMarks } from "./marks";
import { ABOVE, copyText, shareMarks } from "./share";
import { SplitButton } from "./SplitButton";

const KEY = "mizen-illustration-copy";
type Format = "text" | "image";

/** Copies every annotation so far, as text or as an image. Disabled until there is one. */
export function MarksMenu({
  marks,
  onMarks,
}: {
  marks: AllMarks;
  onMarks: (marks: AllMarks) => void;
}) {
  const [format, setFormat] = useState<Format>(() => readDraft<Format>(KEY, () => {}) ?? "text");
  const all = Object.values(marks);
  const empty = !all.length;
  const keep = (next: AllMarks) => {
    onMarks(next);
    writeMarks(next);
  };
  const icons = all.length === 1 ? "1 icon" : `${all.length} icons`;
  // Text has nothing to say about icons that were only drawn on.
  const wordless = !all.some(({ comments }) => comments.length);
  const drawn = all.some(({ strokes }) => strokes.length);
  const copy = () =>
    format === "image" || wordless
      ? shareMarks(all)
      : copyText(
          marksText(all),
          `Comments copied. ${drawn ? "Copy the image too, for what you drew." : "Paste them into the chat."}`
        );
  return (
    <SplitButton label="Copy" size="sm" variant="outline" disabled={empty} onClick={copy}>
      <DropdownMenuLabel>{icons} annotated</DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={wordless ? "image" : format}
        onValueChange={(value) => {
          setFormat(value as Format);
          writeDraft(KEY, value);
        }}
      >
        <DropdownMenuRadioItem value="text" disabled={wordless}>
          Copy comments as text
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="image">Copy as one image</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        onSelect={() => {
          keep({});
          toast("Cleared all annotations", {
            ...ABOVE,
            action: { label: "Undo", onClick: () => keep(marks) },
          });
        }}
      >
        Clear all annotations
      </DropdownMenuItem>
    </SplitButton>
  );
}
