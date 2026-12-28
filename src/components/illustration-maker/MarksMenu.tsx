import AltArrowDown from "@solar-icons/react/csr/arrows/AltArrowDown";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { marksText, writeMarks, type AllMarks } from "./marks";
import { copyText, shareMarks } from "./share";

/** What can be done with every annotation so far. Shows nothing until there is one. */
export function MarksMenu({
  marks,
  onMarks,
}: {
  marks: AllMarks;
  onMarks: (marks: AllMarks) => void;
}) {
  const all = Object.values(marks);
  if (!all.length) return null;
  const keep = (next: AllMarks) => {
    onMarks(next);
    writeMarks(next);
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="outline">
          <span>
            {all.length}
            <span className="max-sm:sr-only"> annotated</span>
          </span>
          <AltArrowDown aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          disabled={!all.some(({ comments }) => comments.length)}
          onSelect={() => copyText(marksText(all), "Comments copied. Paste them into the chat.")}
        >
          Copy comments
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => shareMarks(all)}>Copy as one image</DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            keep({});
            toast("Cleared all annotations", {
              action: { label: "Undo", onClick: () => keep(marks) },
            });
          }}
        >
          Clear all annotations
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
