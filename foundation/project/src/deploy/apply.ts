import type { EntryStates } from '@ez4/state';
import type { DeployOptions } from '../types/options';

import { triggerAllAsync } from '@ez4/project/library';

import { MissingActionProviderError } from '../errors/provider';

export type ApplyDeployOptions = Pick<DeployOptions, 'concurrency' | 'force'>;

export const getApplyOptions = (options: DeployOptions[]): ApplyDeployOptions => {
  return {
    concurrency: Math.min(...options.map(({ concurrency }) => concurrency ?? 25)),
    force: options.some(({ force }) => force)
  };
};

export const applyDeploy = async (newState: EntryStates, oldState: EntryStates, options: ApplyDeployOptions) => {
  const { concurrency, force } = options;

  const result = await triggerAllAsync('deploy:apply', (handler) => {
    return handler({ newState, oldState, concurrency, force });
  });

  if (!result) {
    throw new MissingActionProviderError('deploy:apply');
  }

  return result;
};
