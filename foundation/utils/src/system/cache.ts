export namespace Cache {
  /**
   * Cached value.
   */
  type Value<T> = {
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
  type Entry<T> = {
    /**
     * Cached value.
     */
    cached?: Value<T>;

    /**
     * In-flight value request.
     */
    pending?: Promise<T>;
  };

  /**
   * Cache options.
   */
  export type Options<K, V> = {
    /**
     * Return whether a cached value is still valid.
     * A false result resolves the value again.
     */
    onValidate?: (value: V, key: K) => Promise<boolean> | boolean;

    /**
     * Resolve a value when it is not cached or is no longer fresh.
     */
    onResolve: (key: K) => Promise<V> | V;
  };

  /**
   * In-memory cache for asynchronous values.
   */
  export class Async<K, V> {
    /**
     * Cached and in-flight entries.
     */
    readonly #entries = new Map<K, Entry<V>>();

    /**
     * Cache options.
     */
    readonly #options: Readonly<Options<K, V>>;

    /**
     * Construct an async cache with a shared resolver and optional validator.
     *
     * @param options Cache options.
     */
    constructor(options: Options<K, V>) {
      this.#options = { ...options };
    }

    /**
     * Get a cached value or create it with the resolver.
     *
     * Concurrent calls for the same key share an in-flight resolution.
     * A non-positive TTL bypasses both cached values and in-flight resolutions.
     * An optional validator can reject a cached value before its TTL expires.
     *
     * @param key Cache key.
     * @param ttl Cache TTL in seconds.
     * @returns Cached or resolved value.
     */
    get(key: K, ttl: number): Promise<V> {
      const { onResolve, onValidate } = this.#options;

      if (!(ttl > 0)) {
        return Promise.resolve().then(() => onResolve(key));
      }

      const entry = this.#entries.get(key) ?? {};
      const cached = entry.cached;

      const resolve = () => {
        if (entry.pending) {
          return entry.pending;
        }

        const request = Promise.resolve()
          .then(async () => {
            const value = await onResolve(key);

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
      };

      if (cached && (performance.now() - cached.readAt) / 1000 < ttl) {
        if (!onValidate) {
          return Promise.resolve(cached.value);
        }

        return Promise.resolve().then(async () => {
          const fresh = await onValidate(cached.value, key);

          if (this.#entries.get(key) !== entry || entry.cached !== cached || (performance.now() - cached.readAt) / 1000 >= ttl) {
            return this.get(key, ttl);
          }

          return fresh ? cached.value : resolve();
        });
      }

      return resolve();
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
