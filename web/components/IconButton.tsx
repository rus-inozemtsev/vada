import { Icon, type IconName } from "@/components/Icon";

/** Properties of the icon button. */
interface IconButtonProps {
  icon: IconName;
  /** Name of the action for the tooltip and for screen readers. */
  label: string;
  onClick: () => void;
}

/** Square button with an icon. */
export function IconButton({ icon, label, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      tabIndex={0}
      title={label}
      aria-label={label}
      onClick={onClick}
      className="ui-button ui-button-quiet ui-button-icon"
    >
      <Icon name={icon} />
    </button>
  );
}
