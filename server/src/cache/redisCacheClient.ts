import { createClient, RedisClientType } from "redis";
import { env } from "../env.js";
import { CacheClient } from "./cacheClient.js";

export class RedisCacheClient implements CacheClient {
  private readonly client: RedisClientType;
  private connected = false;

  constructor(private readonly url = env.REDIS_URL ?? "redis://localhost:6379") {
    this.client = createClient({ url: this.url });
    this.client.on("error", (err) => {
      // Surface connection errors without crashing the app
      console.error("[redis] client error", err);
    });
  }

  private async ensureConnected() {
    if (!this.connected) {
      await this.client.connect();
      this.connected = true;
    }
  }

  async get(key: string): Promise<string | null> {
    await this.ensureConnected();
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    await this.ensureConnected();
    if (ttlSeconds && ttlSeconds > 0) {
      await this.client.set(key, value, { EX: ttlSeconds });
    } else {
      await this.client.set(key, value);
    }
  }

  async delete(key: string): Promise<void> {
    await this.ensureConnected();
    await this.client.del(key);
  }

  async disconnect(): Promise<void> {
    if (this.connected) {
      await this.client.quit();
      this.connected = false;
    }
  }
}
