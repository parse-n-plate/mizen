import LayersMinimalistic from "@solar-icons/react/csr/tools/LayersMinimalistic";
import Copy from "@solar-icons/react/csr/ui/Copy";
import TrashBinMinimalistic from "@solar-icons/react/csr/ui/TrashBinMinimalistic";
import { Button } from "@/components/ui/button";

/** What can be done with the selected topping. */
export function ToppingActions({
  front,
  onDuplicate,
  onForward,
  onRemove,
}: {
  /** Whether it already sits in front of the others. */
  front: boolean;
  onDuplicate: () => void;
  onForward: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="mt-3 flex gap-1">
      {[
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
