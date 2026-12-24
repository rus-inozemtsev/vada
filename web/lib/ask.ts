/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/returnValue
 */

/** Value of the button that confirms an action. */
export const CONFIRMED = "confirmed";

/** Opens a question that the page already has. Returns true if the user confirms the action. */
export function ask(id: string): Promise<boolean> {
  const dialog = document.getElementById(id) as HTMLDialogElement;
  dialog.returnValue = "";
  dialog.showModal();
  return new Promise((resolve) => {
    dialog.addEventListener(
      "close",
      () => resolve(dialog.returnValue === CONFIRMED),
      { once: true },
    );
  });
}
