import fs from "node:fs/promises";
import path from "node:path";

import { createSeedState, normalizeStateShape } from "../domain/seed.js";

export class JsonFileStore {
  constructor(filePath, options = {}) {
    this.filePath = filePath;
    this.seedFactory = options.seedFactory || createSeedState;
    this.queue = Promise.resolve();
  }

  async ensureReady() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });

    try {
      await fs.access(this.filePath);
    } catch {
      await this.save(this.seedFactory());
    }
  }

  async load() {
    await this.ensureReady();
    const raw = await fs.readFile(this.filePath, "utf8");
    const parsed = JSON.parse(raw);
    const normalized = normalizeStateShape(parsed);

    if (JSON.stringify(normalized) !== JSON.stringify(parsed)) {
      await this.save(normalized);
    }

    return normalized;
  }

  async save(state) {
    const normalizedState = normalizeStateShape(state);
    const nextState = {
      ...normalizedState,
      meta: {
        ...(normalizedState.meta || {}),
        updatedAt: new Date().toISOString()
      }
    };

    await fs.writeFile(this.filePath, JSON.stringify(nextState, null, 2), "utf8");
  }

  async snapshot() {
    return this.load();
  }

  async transact(mutator) {
    let result;

    const job = this.queue.then(async () => {
      const state = await this.load();
      result = await mutator(state);
      await this.save(state);
      return result;
    });

    this.queue = job.catch(() => undefined);
    return job;
  }

  async reseed() {
    const seed = this.seedFactory();
    await this.save(seed);
    return seed;
  }
}
