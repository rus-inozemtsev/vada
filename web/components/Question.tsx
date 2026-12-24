/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#usage_notes
 */
import { CONFIRMED } from "@/lib/ask";
import { ACTION_BUTTON, QUIET_BUTTON, WINDOW } from "@/lib/styles";

/** Properties of the question. */
interface QuestionProps {
  id: string;
  title: string;
  text: string;
  /** Name of the action that the user confirms. */
  action: string;
  cancel: string;
}

/** Window that asks the user to confirm an action. */
export function Question({ id, title, text, action, cancel }: QuestionProps) {
  return (
    <dialog id={id} aria-label={title} className={`max-w-dialog ${WINDOW}`}>
      <form method="dialog">
        <h2 className="text-lg">{title}</h2>
        <p className="mt-2">{text}</p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button type="submit" value={CONFIRMED} className={ACTION_BUTTON}>
            {action}
          </button>
          <button type="submit" className={QUIET_BUTTON}>
            {cancel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
