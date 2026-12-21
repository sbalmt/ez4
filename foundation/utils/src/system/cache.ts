export namespace Cache {
  /**
   * Cached value.
   */
  type CacheValue<T> = {
    /**
     * Time when the value was read.
     */
    readAt: number;

    /**
     * Cached value.
     */
    value: T;
  };

  /**
   * Cache entry.
   */
  type CacheEntry<T> = {
    /**
     * Cached value.
     */
    cached?: CacheValue<T>;

    /**
     * In-flight value request.
     */
    pending?: Promise<T>;
  };

  /**
   * In-memory cache for asynchronous values.
   */
  export class Async<K, V> {
    /**
     * Cached and in-flight entries.
     */
    readonly #entries = new Map<K, CacheEntry<V>>();

    /**
     * Get a cached value or create it with the given loader.
     *
     * Concurrent calls for the same key share an in-flight load. A non-positive
     * TTL bypasses both cached values and in-flight loads.
     *
     * @param key Cache key.
     * @param ttl Cache TTL in seconds.
     * @param loader Value loader.
     * @returns Cached or loaded value.
     */
    get(key: K, ttl: number, loader: () => Promise<V> | V): Promise<V> {
      if (!(ttl > 0)) {
        return Promise.resolve().then(loader);
      }

      const entry = this.#entries.get(key) ?? {};
      const cached = entry.cached;

      if (cached && (performance.now() - cached.readAt) / 1000 < ttl) {
        return Promise.resolve(cached.value);
      }

      if (entry.pending) {
        return entry.pending;
      }

      const request = Promise.resolve()
        .then(loader)
        .then((value) => {
          if (this.#entries.get(key) === entry) {
            entry.cached = {
              readAt: performance.now(),
              value
            };
          }

          return value;
        })
        .finally(() => {
          if (this.#entries.get(key) === entry) {
            delete entry.pending;

            if (!entry.cached) {
              this.#entries.delete(key);
            }
          }
        });

      entry.pending = request;

      this.#entries.set(key, entry);

      return request;
    }

    /**
     * Delete the cached value for the given key.
     */
    delete(key: K) {
      return this.#entries.delete(key);
    }

    /**
     * Clear all cached values.
     */
    clear() {
      this.#entries.clear();
    }
  }
}
