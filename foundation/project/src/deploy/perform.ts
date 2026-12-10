import { triggerAllAsync } from '@ez4/project/library';
import { DynamicLogger, Logger } from '@ez4/logger';
import { arrayUnique } from '@ez4/utils';

export const performDeploy = async <T>(scopeIds: string[], callback: () => Promise<T> | T) => {
  const allLockIds = arrayUnique(scopeIds);
  const acquiredLockIds: string[] = [];

  const handleLock = async () => {
    let failedAcquire = false;

    const operations = allLockIds.map(async (scopeId: string) => {
      try {
        await triggerAllAsync('deploy:lock', (handler) => handler({ lockId: scopeId }));
        acquiredLockIds.push(scopeId);
      } catch {
        failedAcquire = true;
      }
    });

    await Promise.all(operations);

    if (failedAcquire) {
      throw new Error(`Unable to acquire all locks.`);
    }
  };

  const handleUnlock = async () => {
    const operations = acquiredLockIds.map((scopeId: string) => {
      return triggerAllAsync('deploy:unlock', (handler) => handler({ lockId: scopeId }));
    });

    return Promise.all(operations);
  };

  const handleShutdown = async () => {
    process.stdin.resume();

    await DynamicLogger.logExecution('\r🔓 Releasing lock (for graceful shutdown)', handleUnlock);

    Logger.warn('Deploy interrupted (side effects may have occurred)');

    process.exit(0);
  };

  try {
    process.on('SIGINT', handleShutdown);
    process.on('SIGTERM', handleShutdown);

    await DynamicLogger.logExecution('🔒 Acquiring lock', handleLock);

    return await callback();
  } catch (error) {
    throw error;
  } finally {
    await DynamicLogger.logExecution('🔓 Releasing lock', handleUnlock);

    process.off('SIGTERM', handleShutdown);
    process.off('SIGINT', handleShutdown);
  }
};
