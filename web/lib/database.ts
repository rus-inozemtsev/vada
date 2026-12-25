/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction
 */
import { EMPTY_DATA, type LocalData } from "@/lib/changes";

/** Name of the database of the product. */
const DATABASE = "vada";

/** Version of the format of the database. */
const VERSION = 1;

/** Name of the object store and the key of its only record. */
const STORE = "library";

/** Opens the database and creates its object store at the first launch. */
function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, VERSION);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      resolve(database);
    };
    request.onerror = () => reject(request.error);
  });
}

/**
 * Changes the data in one transaction.
 *
 * - reads the current data and adds the fields that an older record does not have
 * - writes the result with a new revision if the data has changed
 * - deletes the record if the result is null
 * - writes nothing if the change throws an error
 * - returns the data after the transaction
 */
export async function updateData(
  change: (data: LocalData) => LocalData | null,
): Promise<LocalData> {
  const database = await open();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE, "readwrite");
      const store = transaction.objectStore(STORE);
      const request = store.get(STORE);
      let result = EMPTY_DATA;
      let failure: unknown;
      request.onsuccess = () => {
        try {
          const data: LocalData = { ...EMPTY_DATA, ...request.result };
          const next = change(data);
          result = next ?? EMPTY_DATA;
          if (next === null) {
            store.delete(STORE);
          } else if (next !== data) {
            result = { ...next, revision: crypto.randomUUID() };
            store.put(result, STORE);
          }
        } catch (error) {
          failure = error;
          transaction.abort();
        }
      };
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(failure ?? transaction.error);
    });
  } finally {
    database.close();
  }
}
