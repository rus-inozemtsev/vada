/** Version of an item that a device has replaced and may have sent. */
export interface Version<T> {
  id: string;
  item: T;
}

/** What a device knows about an item that it has changed or deleted. */
export interface Origin<T> {
  /** Item after the last exchange, or null for an item that the device has added. */
  base: T | null;
  /** Identifier of the current version. */
  version: string;
  /** Versions that the device has replaced since the last exchange. */
  sent: Version<T>[];
  /** Tells whether the user has deleted the item and returned it. */
  isReturned: boolean;
}

/** Saved item to which a change of a device belongs. */
interface Target<T> {
  id: string;
  /** Item that the device had when it made the change, or null if it is not known. */
  base: T | null;
}

/** Result of a merge. */
interface Merged<T> {
  item: T;
  /** Tells whether the same field has different new values. */
  hasConflict: boolean;
}

/** Largest number of versions that a saved item remembers. */
const MAX_VERSIONS = 50;

/** Adds the current and the replaced versions of a device to the ones that a saved item has received. */
export function addVersion(
  versions: string[],
  origin: Origin<unknown> | undefined,
): string[] {
  if (!origin) {
    return versions;
  }
  const replaced = origin.sent.map((version) => version.id);
  const all = new Set([...versions, ...replaced, origin.version]);
  return [...all].slice(-MAX_VERSIONS);
}

/** Finds the saved items by the identifiers of the versions that they have received. */
export function indexVersions(
  rows: { id: string; versions: string[] }[],
): Map<string, string> {
  return new Map(
    rows.flatMap(({ id, versions }) =>
      versions.map((version): [string, string] => [version, id]),
    ),
  );
}

/**
 * Finds the saved item to which a change belongs.
 *
 * - takes the item that has received the latest of the replaced versions, with this version as the base
 * - otherwise takes the item with the same identifier and the base of the device
 */
export function findTarget<T>(
  id: string,
  origin: Origin<T> | undefined,
  received: Map<string, string>,
): Target<T> {
  const versions = [...(origin?.sent ?? [])].reverse();
  const last = versions.find((version) => received.has(version.id));
  return {
    id: (last && received.get(last.id)) ?? id,
    base: last?.item ?? origin?.base ?? null,
  };
}

/** Tells whether two items have the same fields. */
export function isSame<T extends object>(first: T, second: T): boolean {
  const fields = Object.keys(first) as (keyof T)[];
  return fields.every((field) => first[field] === second[field]);
}

/**
 * Joins the saved item with the version of a device.
 *
 * - takes the version of the device if its base is not known
 * - takes each field from the side that has changed it
 * - returns the saved item and reports a conflict if both sides have changed a field
 */
export function merge<T extends object>(
  saved: T,
  change: T,
  base: T | null,
): Merged<T> {
  if (!base) {
    return { item: change, hasConflict: false };
  }
  const item = { ...saved };
  for (const field of Object.keys(saved) as (keyof T)[]) {
    if (saved[field] === base[field]) {
      item[field] = change[field];
    } else if (
      change[field] !== saved[field] &&
      change[field] !== base[field]
    ) {
      return { item: saved, hasConflict: true };
    }
  }
  return { item, hasConflict: false };
}
