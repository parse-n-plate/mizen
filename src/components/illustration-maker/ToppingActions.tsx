import LayersMinimalistic from "@solar-icons/react/csr/tools/LayersMinimalistic";
import AddCircle from "@solar-icons/react/csr/ui/AddCircle";
import Copy from "@solar-icons/react/csr/ui/Copy";
import MinusCircle from "@solar-icons/react/csr/ui/MinusCircle";
import TrashBinMinimalistic from "@solar-icons/react/csr/ui/TrashBinMinimalistic";
import { Button } from "@/components/ui/button";

/** What can be done with the selected topping. */
export function ToppingActions({
  size,
  front,
  onResize,
  onDuplicate,
  onForward,
  onRemove,
}: {
  size: number;
  /** Whether it already sits in front of the others. */
  front: boolean;
  onResize: (by: number) => void;
  onDuplicate: () => void;
  onForward: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="mt-3 flex gap-1">
      {[
        { label: "Smaller", Icon: MinusCircle, run: () => onResize(-0.15), disabled: size <= 0.5 },
        { label: "Larger", Icon: AddCircle, run: () => onResize(0.15), disabled: size >= 2 },
        { label: "Duplicate", Icon: Copy, run: onDuplicate },
        { label: "Bring forward", Icon: LayersMinimalistic, run: onForward, disabled: front },
        { label: "Remove", Icon: TrashBinMinimalistic, run: onRemove },
      ].map(({ label, Icon, run, disabled }) => (
        <Button
          key={label}
          size="icon"
          variant="ghost"
          title={label}
          aria-label={label}
          disabled={disabled}
          onClick={run}
        >
          <Icon aria-hidden />
        </Button>
      ))}
    </div>
  );
}
