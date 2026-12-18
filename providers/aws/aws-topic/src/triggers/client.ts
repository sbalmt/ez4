import type { DeployOptions, EventContext, ContextSource } from '@ez4/project/library';
import type { TopicImport, TopicService } from '@ez4/topic/library';
import type { TopicState } from '../topic/types';

import { getDefinitionName } from '@ez4/project/library';

import { getTopicState } from '../topic/utils';
import { getTopicVersionId } from './utils';

export const prepareLinkedClient = (context: EventContext, service: TopicService | TopicImport, options: DeployOptions): ContextSource => {
  const topicState = getTopicState(context, service.name, options);
  const topicId = topicState.entryId;

  const topicArn = getDefinitionName<TopicState>(topicId, 'topicArn');

  const schema = JSON.stringify(service.schema);

  const parameters = JSON.stringify({
    fifoMode: service.fifoMode,
    versionId: getTopicVersionId(service)
  });

  return {
    module: 'Client',
    from: '@ez4/aws-topic/client',
    constructor: `@{EZ4_MODULE_IMPORT}.make(${topicArn}, ${schema}, ${parameters})`,
    dependencyIds: [topicId],
    connectionIds: [topicId]
  };
};
