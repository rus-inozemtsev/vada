"use client";

import { Dialog } from "@/components/Dialog";
import type { Messages } from "@/lib/messages";

/** Properties of the question. */
interface ConfirmDialogProps {
  title: string;
  text: string;
  texts: Messages["manager"];
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

/** Question before a deletion. */
export function ConfirmDialog({
  title,
  text,
  texts,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Dialog
      title={title}
      submitLabel={texts.remove}
      isDangerous
      texts={texts}
      onSubmit={onConfirm}
      onClose={onClose}
    >
      <p className="text-muted">{text}</p>
    </Dialog>
  );
}
