/**
 * Incoming request.
 */
export type TopicRequest = {
  /**
   *  Unique identifier for the request.
   */
  readonly requestId: string;

  /**
   * Time the event was published to the topic.
   */
  readonly publishedAt: Date;

  /**
   * Unique identifier across multiple services.
   */
  readonly traceId?: string;
};
