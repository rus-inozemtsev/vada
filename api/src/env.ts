/**
 * @see https://bun.sh/docs/runtime/env
 */

/**
 * Reads a required environment variable.
 *
 * - looks up the variable by name
 * - throws an error if the variable is missing or empty
 * - returns the value
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not set`);
  }
  return value;
}

/**
 * Reads a required environment variable that holds a list separated by commas.
 *
 * - reads the value
 * - splits it by commas and removes the spaces and the empty items
 * - throws an error if no items are left
 * - returns the items
 */
function requiredList(name: string): string[] {
  const items = required(name)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  if (items.length === 0) {
    throw new Error(`Environment variable ${name} has no values`);
  }
  return items;
}

/** Settings of the service. All of them come from the environment. */
export const env = {
  /** Connection string of the Postgres database. */
  databaseUrl: required("DATABASE_URL"),
  /** Address at which this service reaches the auth API. */
  authApiUrl: required("AUTH_API_URL"),
  /** Accepted issuers of the access tokens. */
  authIssuers: requiredList("AUTH_ISSUER"),
  /** Public origin of Vada. It is the audience of the access tokens. */
  publicUrl: new URL(required("PUBLIC_URL")).origin,
  /** Port on which the service listens. */
  port: Number(process.env.PORT ?? 3000),
};
