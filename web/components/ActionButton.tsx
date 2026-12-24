"use client";

import type { ComponentProps } from "react";
import { type Action, runAction } from "@/lib/actions";

/** Properties of the button. */
interface ActionButtonProps extends Omit<
  ComponentProps<"button">,
  "type" | "onClick"
> {
  action: Action;
}

/** Button that runs one of the common actions of the bookmark manager. */
export function ActionButton({ action, ...props }: ActionButtonProps) {
  return (
    <button
      type="button"
      tabIndex={0}
      onClick={() => runAction(action)}
      {...props}
    />
  );
}
