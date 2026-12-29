import type { EntryStates } from '@ez4/state';

import { deepEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

import { createQueueFunction } from '@ez4/aws-queue';
import { ArchitectureType, RuntimeType } from '@ez4/project';
import { createLogGroup } from '@ez4/aws-logs';
import { createRole } from '@ez4/aws-identity';
import { SchemaType } from '@ez4/schema';

import { mockStepContext } from './common/context';
import { getRoleDocument } from './common/role';

describe('queue mapping runtime', { timeout: 60000 }, () => {
  it('assert :: bundles and runs an SQS handler', async () => {
    const state: EntryStates = {};

    const role = createRole(state, [], {
      roleName: 'ez4-test-queue-mapping-runtime-role',
      roleDocument: getRoleDocument()
    });

    const logs = createLogGroup(state, {
      groupName: 'ez4-test-queue-mapping-runtime-logs',
      retention: 1
    });

    const resource = createQueueFunction(state, role, logs, {
      functionName: 'ez4-test-queue-mapping-runtime',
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
      messageSchema: {
        type: SchemaType.Object,
        properties: {
          message: {
            type: SchemaType.String
          }
        }
      },
      backoff: {
        attempts: 3,
        minDelay: 1,
        maxDelay: 5
      }
    });

    const [bundle] = await resource.parameters.getFunctionBundle(mockStepContext());

    const { sqsEventEntrypoint } = await import(pathToFileURL(bundle).href);

    const response = await sqsEventEntrypoint(
      {
        Records: [
          {
            messageId: 'message-1',
            receiptHandle: 'receipt-1',
            body: JSON.stringify({ message: 'hello' }),
            attributes: {
              ApproximateReceiveCount: '1',
              SentTimestamp: `${Date.now()}`
            },
            messageAttributes: {},
            md5OfBody: '',
            eventSource: 'aws:sqs',
            eventSourceARN: 'invalid',
            awsRegion: 'us-east-1'
          }
        ]
      },
      {
        invokedFunctionArn: 'arn:aws:lambda:queue-mapping',
        awsRequestId: 'queue-request-1',
        getRemainingTimeInMillis: () => 5000
      }
    );

    deepEqual(response, {
      batchItemFailures: []
    });
  });
});
