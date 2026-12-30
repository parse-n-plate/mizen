/** Whether a key press belongs to a field, slider or menu, rather than the page. */
export const isTyping = (event: KeyboardEvent) =>
  event.defaultPrevented ||
  !!(event.target as HTMLElement).closest?.(
    "input, textarea, [role=slider], [role=menu], [role=dialog]"
  );
