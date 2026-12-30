import { toast } from "sonner";
import { marksImage, type Marks } from "./marks";

/** Clear of the pens, which are at the bottom. */
export const ABOVE = { position: "top-center" } as const;

export const saveFile = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** Copies a picture of the annotations, or downloads it where pictures cannot be copied. */
export async function shareMarks(all: Marks[]) {
  const picture = marksImage(all);
  try {
    // Given as a promise, since Safari only allows copying right after the press.
    await navigator.clipboard.write([new ClipboardItem({ "image/png": picture })]);
    toast.success("Image copied. Paste it into the chat.", ABOVE);
  } catch {
    try {
      saveFile(await picture, "illustration-notes.png");
      toast.success("Image downloaded. Attach it in the chat.", ABOVE);
    } catch {
      toast.error("Couldn't make the image. Try again.", ABOVE);
    }
  }
}

/** The older way to copy, which also works in a frame that has no clipboard access. */
const copySelection = (text: string) => {
  const focused = document.activeElement;
  const field = document.createElement("textarea");
  field.value = text;
  field.style.cssText = "position:fixed;opacity:0";
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (focused instanceof HTMLElement) focused.focus();
  return copied;
};

export async function copyText(text: string, message: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(message, ABOVE);
  } catch {
    if (copySelection(text)) toast.success(message, ABOVE);
    else toast.error("Couldn't copy. Allow clipboard access and try again.", ABOVE);
  }
}
