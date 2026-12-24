/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#usage_notes
 */
import { CONFIRMED } from "@/lib/ask";

/** Properties of the question. */
interface QuestionProps {
  id: string;
  title: string;
  text: string;
  /** Name of the action that the user confirms. */
  action: string;
  cancel: string;
}

/** Window that asks the user to confirm an action that erases data. */
export function Question({ id, title, text, action, cancel }: QuestionProps) {
  return (
    <dialog id={id} aria-label={title} className="ui-dialog">
      <form method="dialog">
        <h2 className="ui-dialog-title">{title}</h2>
        <p>{text}</p>
        <div className="ui-dialog-buttons">
          <button
            type="submit"
            value={CONFIRMED}
            className="ui-button ui-button-danger"
          >
            {action}
          </button>
          <button type="submit" className="ui-button ui-button-quiet">
            {cancel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
