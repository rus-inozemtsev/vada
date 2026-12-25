import { ActionButton } from "@/components/ActionButton";
import { Icon } from "@/components/Icon";

/** Properties of the text. */
interface StatusTextProps {
  /** Tells whether the last synchronization has failed. */
  hasFailed: boolean;
  children: string;
}

/** State of the synchronization. The narrow side panel shows a button of the settings in place of the text of an error. */
export function StatusText({ hasFailed, children }: StatusTextProps) {
  return (
    <>
      <span
        role="status"
        className={`compact:sr-only ${hasFailed ? "text-danger" : "text-muted"}`}
      >
        {children}
      </span>
      {hasFailed && (
        <ActionButton
          action="openSettings"
          aria-label={children}
          title={children}
          className="ui-button ui-button-quiet ui-button-icon mx-auto flex text-danger not-compact:hidden"
        >
          <Icon name="sync" />
        </ActionButton>
      )}
    </>
  );
}
