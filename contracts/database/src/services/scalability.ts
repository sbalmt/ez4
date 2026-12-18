/**
 * Database scalability configuration.
 */
export interface DatabaseScalability {
  /**
   * Minimum scalability threshold.
   */
  minCapacity: number;

  /**
   * Maximum scalability threshold.
   */
  maxCapacity: number;

  /**
   * Number of read replicas to provision.
   * Defaults to 0. Support depends on the database provider.
   */
  replicas?: number;
}
