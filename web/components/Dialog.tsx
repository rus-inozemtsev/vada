/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 * @see https://react.dev/reference/react/useActionState
 */
"use client";

import {
  type ReactNode,
  startTransition,
  useActionState,
  useEffect,
  useRef,
} from "react";
import { ChangeError } from "@/lib/changes";
import { type ErrorTexts, errorText } from "@/lib/error-text";
import { isCommand } from "@/lib/keys";

/** Properties of the dialog. */
interface DialogProps {
  title: string;
  /** Text of the main button. Without it the button says that the form is saved. */
  submitLabel?: string;
  /** Whether the form deletes something. */
  isDangerous?: boolean;
  texts: ErrorTexts & { save: string; cancel: string };
  onSubmit: (data: FormData) => Promise<void>;
  onClose: () => void;
  children: ReactNode;
}

/** Modal form that closes after a successful submission and shows an error otherwise. */
export function Dialog({
  title,
  submitLabel,
  isDangerous = false,
  texts,
  onSubmit,
  onClose,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, submit, isPending] = useActionState<string | null, FormData>(
    async (_previous, data) => {
      try {
        await onSubmit(data);
        ref.current?.close();
        return null;
      } catch (cause) {
        return errorText(texts, cause instanceof ChangeError ? cause.code : "");
      }
    },
    null,
  );

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className="ui-dialog"
    >
      <form
        onKeyDown={(event) => {
          if (event.key === "Enter" && isCommand(event)) {
            event.preventDefault();
            event.currentTarget.requestSubmit();
          }
        }}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          startTransition(() => submit(data));
        }}
      >
        <h2 className="ui-dialog-title">{title}</h2>
        <div className="flex flex-col gap-4">
          {children}
          {error && (
            <p role="alert" className="ui-error">
              {error}
            </p>
          )}
        </div>
        <div className="ui-dialog-buttons">
          <button
            type="submit"
            tabIndex={0}
            disabled={isPending}
            className={`ui-button ${isDangerous ? "ui-button-danger" : "ui-button-primary"}`}
          >
            {submitLabel ?? texts.save}
          </button>
          <button
            type="button"
            tabIndex={0}
            onClick={() => ref.current?.close()}
            className="ui-button ui-button-quiet"
          >
            {texts.cancel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
