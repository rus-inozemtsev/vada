/** What a device knows about an item that it has changed. */
export interface Origin<T> {
  /** Item after the last exchange, or null for an item that the device has added. */
  base: T | null;
  /** Versions that the device has replaced since then and may have sent. */
  sent: T[];
  /** Identifier of a separate item for the version of the device. */
  copyId: string;
}

/** Result of a merge. */
interface Merged<T> {
  item: T;
  /** Tells whether the same field has different new values. */
  hasConflict: boolean;
}

/** Tells whether the device knows the saved value of a field. */
function isKnown<T>(
  saved: T,
  { base, sent }: Origin<T>,
  field: keyof T,
): boolean {
  return [base, ...sent].some((item) => item?.[field] === saved[field]);
}

/** Tells whether the device knows the saved item, so nobody else has changed it. */
export function isUntouched<T extends object>(
  saved: T,
  origin: Origin<T>,
): boolean {
  const fields = Object.keys(saved) as (keyof T)[];
  return fields.every((field) => isKnown(saved, origin, field));
}

/**
 * Joins the saved item with the version of a device.
 *
 * - takes the version of the device if its origin is unknown
 * - takes each field from the side that has changed it
 * - returns the saved item and reports a conflict if both sides have changed a field
 */
export function merge<T extends object>(
  saved: T,
  change: T,
  origin: Origin<T> | undefined,
): Merged<T> {
  if (!origin) {
    return { item: change, hasConflict: false };
  }
  const item = { ...saved };
  for (const field of Object.keys(saved) as (keyof T)[]) {
    if (isKnown(saved, origin, field)) {
      item[field] = change[field];
    } else if (
      change[field] !== saved[field] &&
      change[field] !== origin.base?.[field]
    ) {
      return { item: saved, hasConflict: true };
    }
  }
  return { item, hasConflict: false };
}
