import type { DynamicLogLine } from '@ez4/logger';

import { DynamicLogger, LogFormat, LogColor, Logger as ProjectLogger } from '@ez4/logger';
import { finished } from 'node:stream';

export type OperationLogLine = {
  update: (message: string) => void;
  markSkipped: (reason: string) => void;
};

export namespace OperationLogger {
  export type Callback<T> = (logger: OperationLogLine) => T | Promise<T>;

  type InternalLogger = {
    instance: DynamicLogLine;
    token: number;
  };

  type InternalBuffer = {
    message: string;
    token: number;
  };

  type InternalState = {
    loggers: InternalLogger[];
    buffers: InternalBuffer[];
    random: number;
    tokens: number;
    limit: number;
    stats: string;
  };

  const STATE: InternalState = {
    limit: Math.max(5, Math.trunc(process.stdout.rows / 1.5)),
    loggers: [],
    buffers: [],
    random: 0,
    tokens: 0,
    stats: ''
  };

  export const maxLines = (limit: number) => {
    STATE.limit = Math.max(2, limit);
  };

  export const setStats = (stats: string) => {
    STATE.stats = stats;
  };

  export const logExecution = async <T>(serviceName: string, resource: string, operation: string, callback: Callback<T>) => {
    const token = STATE.tokens++;

    updateLogLine(
      token,
      `▶️  Starting ${LogFormat.toBold(resource)} ${operation} ${LogFormat.toColor(LogColor.BrightBlack, `[${serviceName}]`)}`
    );

    let skipReason: string | undefined;

    const logger: OperationLogLine = {
      markSkipped: (reason: string) => {
        skipReason = reason;
      },
      update: (message: string) => {
        updateLogLine(
          token,
          `⏳ Resource ${LogFormat.toBold(resource)} ${LogFormat.toColor(LogColor.BrightBlack, `[${serviceName}: ${message}]`)}`
        );
      }
    };

    try {
      const result = await callback(logger);

      finishLogLine(
        token,
        `${skipReason ? '🟨 Skipping' : '✅ Finished'} ${LogFormat.toBold(resource)} ${operation} ` +
          LogFormat.toColor(LogColor.BrightBlack, `[${serviceName}${skipReason ? `: ${skipReason}` : ''}]`)
      );

      return result;
      //
    } catch (error) {
      finishLogLine(
        token,
        `❌ Finished ${LogFormat.toColor(LogColor.Red, LogFormat.toBold(resource))} ${operation}` +
          ` with errors ${LogFormat.toColor(LogColor.BrightBlack, `[${serviceName}]`)}`
      );

      throw error;
    }
  };

  const updateLogStats = () => {
    if (!process.stdout.isTTY) {
      return;
    }

    const { loggers, buffers, stats } = STATE;

    const other = buffers.length;
    const total = loggers.length + other;
    const label = total > 1 ? 'changes' : 'change';

    process.stdout.clearLine(0);

    if (other > 0) {
      process.stdout.write(`${stats} (processing ${total} ${label}, ${other} hidden)\r`);
    } else {
      process.stdout.write(`${stats} (processing ${total} ${label})\r`);
    }
  };

  const updateLogLine = (token: number, message: string) => {
    const { loggers, limit } = STATE;

    const tokenLine = loggers.find((current) => current.token === token);

    if (tokenLine) {
      tokenLine.instance.update(message);
      updateLogStats();
      return;
    }

    if (loggers.length >= limit) {
      const randomLine = loggers[STATE.random++ % loggers.length];

      updateLogBuffer(randomLine.token, randomLine.instance.message);

      randomLine.instance.update(message);
      randomLine.token = token;

      updateLogStats();
      return;
    }

    loggers.push({
      instance: DynamicLogger.logLine(message),
      token
    });

    updateLogStats();
  };

  const finishLogLine = (token: number, message: string) => {
    const { loggers } = STATE;

    const tokenLine = loggers.find((current) => current.token === token);
    const firstLine = loggers.shift();

    removeLogBuffer(token);

    if (!firstLine) {
      ProjectLogger.log(message);
      restoreLogBuffer();
      updateLogStats();
      return;
    }

    if (tokenLine !== firstLine) {
      if (tokenLine) {
        tokenLine.instance.update(firstLine.instance.message);
        tokenLine.token = firstLine.token;
      } else {
        updateLogBuffer(firstLine.token, firstLine.instance.message);
      }
    }

    firstLine.instance.update(message);

    restoreLogBuffer();
    updateLogStats();
  };

  const updateLogBuffer = (token: number, message: string) => {
    const { buffers } = STATE;

    const tokenBuffer = buffers.find((current) => current.token === token);

    if (!tokenBuffer) {
      buffers.push({ message, token });
    } else {
      tokenBuffer.message = message;
    }
  };

  const removeLogBuffer = (token: number) => {
    const { buffers } = STATE;

    const tokenIndex = buffers.findIndex((current) => current.token === token);

    if (tokenIndex >= 0) {
      buffers.splice(tokenIndex, 1);
    }
  };

  const restoreLogBuffer = () => {
    const firstBuffer = STATE.buffers.shift();

    if (firstBuffer) {
      updateLogLine(firstBuffer.token, firstBuffer.message);
    }
  };
}
