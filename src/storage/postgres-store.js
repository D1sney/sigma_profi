import postgres from "postgres";

import { createSeedState, normalizeStateShape } from "../domain/seed.js";

export class PostgresStore {
  constructor(connectionString, options = {}) {
    this.connectionString = connectionString;
    this.seedFactory = options.seedFactory || createSeedState;
    this.sql = postgres(connectionString, {
      max: 1,
      idle_timeout: 5,
      connect_timeout: 15
    });
    this.queue = Promise.resolve();
    this.readyPromise = null;
  }

  async ensureReady() {
    if (!this.readyPromise) {
      this.readyPromise = (async () => {
        await this.sql`
          create table if not exists app_state (
            state_key text primary key,
            value jsonb not null,
            updated_at timestamptz not null default now()
          )
        `;

        const rows = await this.sql`select state_key from app_state where state_key = 'main' limit 1`;

        if (rows.length === 0) {
          await this.save(this.seedFactory());
        }
      })().catch((error) => {
        this.readyPromise = null;
        throw error;
      });
    }

    return this.readyPromise;
  }

  async load() {
    await this.ensureReady();
    const rows = await this.sql`select value from app_state where state_key = 'main' limit 1`;
    const parsed = rows[0]?.value || this.seedFactory();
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

    await this.sql`
      insert into app_state (state_key, value, updated_at)
      values ('main', ${this.sql.json(nextState)}, now())
      on conflict (state_key)
      do update set value = excluded.value, updated_at = excluded.updated_at
    `;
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
