import type { ConnectResourceEvent, DeployOptions, PrepareResourceEvent, ServiceEvent } from '@ez4/project/library';
import type { CronService } from '@ez4/scheduler/library';
import type { EntryStates } from '@ez4/state';

import { isCronService, isDynamicCronService } from '@ez4/scheduler/library';
import { getServiceName } from '@ez4/project/library';
import { isRoleState } from '@ez4/aws-identity';

import { createGroup } from '../group/service';
import { createSchedule } from '../schedule/service';
import { connectTarget, prepareScheduleTarget } from './target';
import { prepareLinkedClient } from './client';
import { RoleMissingError } from './errors';
import { Defaults } from './defaults';

export const prepareLinkedServices = (event: ServiceEvent) => {
  const { service, options, context } = event;

  if (isCronService(service) && service.schema) {
    return prepareLinkedClient(context, service, options);
  }

  return null;
};

export const prepareCronServices = (event: PrepareResourceEvent) => {
  const { state, service, options, context } = event;

  if (!isCronService(service)) {
    return false;
  }

  if (!context.role || !isRoleState(context.role)) {
    throw new RoleMissingError();
  }

  const { expression, timezone, startDate, endDate, maxAge = Defaults.MaxAge, maxRetries = Defaults.MaxRetries } = service;

  const functionState = prepareScheduleTarget(state, service, options, context);
  const groupState = prepareScheduleGroup(state, service, options);

  const scheduleState = createSchedule(state, context.role, functionState, groupState, {
    description: service.labels?.summary ?? service.labels?.description,
    scheduleName: getServiceName(service, options),
    dynamic: isDynamicCronService(service),
    enabled: !service.disabled,
    expression,
    timezone,
    startDate,
    endDate,
    maxRetries,
    maxAge
  });

  context.setServiceState(service, options, scheduleState);

  return true;
};

export const connectCronResources = (event: ConnectResourceEvent) => {
  const { state, service, options, context } = event;

  if (isCronService(service)) {
    connectTarget(state, service, options, context);
  }
};

const prepareScheduleGroup = (state: EntryStates, service: CronService, options: DeployOptions) => {
  if (!service.group) {
    return undefined;
  }

  const groupName = getServiceName(service.group, options);

  return createGroup(state, {
    groupName,
    tags: {
      ...service.tags,
      ...options.tags
    }
  });
};
