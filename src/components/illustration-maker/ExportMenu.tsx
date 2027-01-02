import { useState } from "react";
import Download from "@solar-icons/react/csr/arrows-action/DownloadMinimlistic";
import { DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu";
import { readDraft, writeDraft } from "./draft";
import { copyText, saveFile } from "./share";
import { SplitButton } from "./SplitButton";

const KEY = "mizen-illustration-export";

/** Text to paste into the source is only useful to whoever is working on the set. */
const forDevelopers = process.env.NODE_ENV === "development";

/** Exports the drawing in the format last chosen. */
export function ExportMenu({ id, svg, entry }: { id: string; svg: string; entry: () => string }) {
  const formats = [
    {
      value: "download",
      label: "Download SVG",
      run: () => saveFile(new Blob([svg], { type: "image/svg+xml" }), `${id}.svg`),
    },
    { value: "copy", label: "Copy SVG", run: () => copyText(svg, "SVG copied") },
    ...(forDevelopers
      ? [
          {
            value: "entry",
            label: "Copy catalog entry",
            run: () => copyText(entry(), "Catalog entry copied"),
          },
        ]
      : []),
  ];
  const [value, setValue] = useState(() => readDraft<string>(KEY, () => {}));
  const format = formats.find((item) => item.value === value) ?? formats[0];
  return (
    <SplitButton
      label="Export"
      icon={<Download aria-hidden className="sm:hidden" />}
      title={format.label}
      variant="primary-blue"
      onClick={format.run}
    >
      <DropdownMenuRadioGroup
        value={format.value}
        onValueChange={(next) => {
          setValue(next);
          writeDraft(KEY, next);
        }}
      >
        {formats.map((item) => (
          <DropdownMenuRadioItem key={item.value} value={item.value}>
            {item.label}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </SplitButton>
  );
}
