import type { DeployOptions, EventContext, ContextSource } from '@ez4/project/library';
import type { CronService } from '@ez4/scheduler/library';
import type { RoleState } from '@ez4/aws-identity';

import { getDefinitionName, getServiceName } from '@ez4/project/library';
import { getAccountId, getRegion, isRoleState } from '@ez4/aws-identity';
import { buildFunctionVersionArn } from '@ez4/aws-function';

import { getScheduleState, getScheduleTargetState } from '../schedule/utils';
import { RoleMissingError } from './errors';
import { getInternalName } from './utils';
import { Defaults } from './defaults';

export const prepareLinkedClient = async (context: EventContext, service: CronService, options: DeployOptions): Promise<ContextSource> => {
  if (!context.role || !isRoleState(context.role)) {
    throw new RoleMissingError();
  }

  const { target, schema, group, maxRetries = Defaults.MaxRetries, maxAge = Defaults.MaxAge } = service;

  const targetInternalName = getInternalName(service, target.handler.name);
  const targetFunctionState = getScheduleTargetState(context, targetInternalName, options);

  const scheduleState = getScheduleState(context, service.name, options);

  const [region, accountId] = await Promise.all([getRegion(), getAccountId()]);

  const roleArn = getDefinitionName<RoleState>(context.role.entryId, 'roleArn');
  const functionArn = JSON.stringify(buildFunctionVersionArn(region, accountId, targetFunctionState.parameters.functionName));
  const groupName = group ? JSON.stringify(getServiceName(group, options)) : 'undefined';

  const clientParameters = JSON.stringify({
    prefix: getServiceName('', options),
    schema,
    defaults: {
      maxRetries,
      maxAge
    }
  });

  return {
    from: '@ez4/aws-scheduler/client',
    module: 'Client',
    constructor: `@{EZ4_MODULE_IMPORT}.make(${roleArn}, ${functionArn}, ${groupName}, ${clientParameters})`,
    dependencyIds: scheduleState.dependencies.filter((entryId) => entryId !== targetFunctionState.entryId),
    connectionIds: [scheduleState.entryId]
  };
};
