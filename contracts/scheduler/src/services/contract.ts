import type { Service as CommonService } from '@ez4/common';
import type { LinkedVariables } from '@ez4/project/library';
import type { CronIncoming } from './incoming';
import type { CronListener } from './listener';
import type { CronMiddleware } from './middleware';
import type { CronHandler } from './handler';
import type { CronRequest } from './request';
import type { CronTarget } from './target';
import type { CronEvent } from './event';
import type { Client } from './client';

/**
 * Provide all contracts for a self-managed Cron service.
 */
export namespace Cron {
  export type Event = CronEvent;
  export type Request = CronRequest;

  export type Incoming<T extends Event | null> = CronIncoming<T>;

  export type Listener<T extends Event | null> = CronListener<T>;
  export type Middleware<T extends Event | null> = CronMiddleware<T>;
  export type Handler<T extends Event | null> = CronHandler<T>;

  export type Target<T extends Event | null> = CronTarget<T>;

  export type ServiceEvent<T extends Event | null = null> = CommonService.AnyEvent<Incoming<T>>;

  /**
   * Cron Target definition.
   */
  export type UseTarget<T extends Target<any>> = T;

  /**
   * Cron Tags definition.
   */
  export type UseTags<T extends CommonService.Tags> = T;

  /**
   * Cron service.
   */
  export declare abstract class Service<T extends Event | null = null> implements CommonService.Provider {
    /**
     * Scheduler target.
     */
    abstract readonly target: Target<T>;

    /**
     * Scheduler expression or literal 'dynamic' when the created cron service is dynamic.
     */
    abstract readonly expression: 'dynamic' | string;

    /**
     * Event schema.
     */
    readonly schema: T;

    /**
     * Scheduler group name.
     */
    readonly group?: string;

    /**
     * Scheduler expression timezone.
     */
    readonly timezone?: string;

    /**
     * An ISO date to determine when the scheduler should start to work.
     */
    readonly startDate?: string;

    /**
     * An ISO date to determine when the scheduler should stop to work.
     */
    readonly endDate?: string;

    /**
     * Maximum retry attempts when the scheduler fails to invoke the target handler.
     * This does not retry a handler that fails during execution.
     * Default is: 0
     */
    readonly maxRetries?: number;

    /**
     * Maximum age (in seconds) for the event to remain eligible for retries after
     * the scheduler fails to invoke the target handler.
     * Default is: 3600
     */
    readonly maxAge?: number;

    /**
     * Determines whether or not the scheduler is disabled.
     */
    readonly disabled?: boolean;

    /**
     * Variables associated to the target.
     */
    readonly variables?: LinkedVariables;

    /**
     * Queue Tags definition.
     */
    readonly tags?: CommonService.Tags;

    /**
     * Service client.
     */
    readonly client: T extends null ? never : Client<NonNullable<T>>;

    /**
     * No service options available.
     */
    readonly options: never;
  }
}
