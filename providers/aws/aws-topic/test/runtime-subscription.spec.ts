import type { EntryStates } from '@ez4/state';

import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

import { createSubscriptionFunction } from '@ez4/aws-topic';
import { ArchitectureType, RuntimeType } from '@ez4/project';
import { createLogGroup } from '@ez4/aws-logs';
import { createRole } from '@ez4/aws-identity';
import { SchemaType } from '@ez4/schema';

import { mockStepContext } from './common/context';
import { getRoleDocument } from './common/role';

describe('topic subscription runtime', { timeout: 60000 }, () => {
  it('assert :: bundles and runs an SNS handler', async () => {
    const state: EntryStates = {};

    const role = createRole(state, [], {
      roleName: 'ez4-test-topic-subscription-runtime-role',
      roleDocument: getRoleDocument()
    });

    const logs = createLogGroup(state, {
      groupName: 'ez4-test-topic-subscription-runtime-logs',
      retention: 1
    });

    const resource = createSubscriptionFunction(state, role, logs, {
      functionName: 'ez4-test-topic-subscription-runtime',
      projectName: 'ez4-test',
      projectPrefix: 'ez4',
      projectBranch: '',
      architecture: ArchitectureType.Arm,
      runtime: RuntimeType.Node24,
      variables: [],
      memory: 128,
      timeout: 5,
      workspacePath: process.cwd(),
      handler: {
        sourceFile: join('test/files', 'event-handler.ts'),
        functionName: 'handle',
        dependencies: []
      },
      eventSchema: {
        type: SchemaType.Object,
        properties: {
          message: {
            type: SchemaType.String
          }
        }
      }
    });

    const [bundle] = await resource.parameters.getFunctionBundle(mockStepContext());

    const { snsEventEntrypoint } = await import(pathToFileURL(bundle).href);

    await snsEventEntrypoint(
      {
        Records: [
          {
            Sns: {
              Message: JSON.stringify({ message: 'hello' }),
              Timestamp: new Date().toISOString(),
              MessageAttributes: {}
            }
          }
        ]
      },
      {
        invokedFunctionArn: 'arn:aws:lambda:topic-event',
        awsRequestId: 'topic-request-1',
        getRemainingTimeInMillis: () => 5000
      }
    );
  });
});
