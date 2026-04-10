import { DATABASE_URL, DATA_FILE } from "../config.js";
import { JsonFileStore } from "./json-file-store.js";
import { PostgresStore } from "./postgres-store.js";

export function createStore() {
  if (DATABASE_URL) {
    return new PostgresStore(DATABASE_URL);
  }

  return new JsonFileStore(DATA_FILE);
}
