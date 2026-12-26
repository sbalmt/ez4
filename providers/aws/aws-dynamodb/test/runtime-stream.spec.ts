import type { EntryStates } from '@ez4/state';

import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

import { createStreamFunction } from '@ez4/aws-dynamodb';
import { ArchitectureType, RuntimeType } from '@ez4/project';
import { createLogGroup } from '@ez4/aws-logs';
import { createRole } from '@ez4/aws-identity';
import { SchemaType } from '@ez4/schema';

import { mockStepContext } from './common/context';
import { getRoleDocument } from './common/role';

describe('dynamodb stream runtime', { timeout: 60000 }, () => {
  it('assert :: bundles and runs a stream handler', async () => {
    const state: EntryStates = {};

    const role = createRole(state, [], {
      roleName: 'ez4-test-dynamodb-stream-runtime-role',
      roleDocument: getRoleDocument()
    });

    const logs = createLogGroup(state, {
      groupName: 'ez4-test-dynamodb-stream-runtime-logs',
      retention: 1
    });

    const resource = createStreamFunction(state, role, logs, {
      functionName: 'ez4-test-dynamodb-stream-runtime',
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
        sourceFile: join('test/files', 'stream-handler.ts'),
        functionName: 'handle',
        dependencies: []
      },
      tableSchema: {
        type: SchemaType.Object,
        properties: {
          id: {
            type: SchemaType.String
          },
          name: {
            type: SchemaType.String
          }
        }
      }
    });

    const [bundle] = await resource.parameters.getFunctionBundle(mockStepContext());

    const { dbEventEntrypoint } = await import(pathToFileURL(bundle).href);

    await dbEventEntrypoint(
      {
        Records: [
          {
            eventName: 'INSERT',
            dynamodb: {
              NewImage: {
                id: { S: 'item-1' },
                name: { S: 'item' }
              }
            }
          }
        ]
      },
      {
        invokedFunctionArn: 'arn:aws:lambda:dynamodb-stream',
        awsRequestId: 'dynamodb-request-1',
        getRemainingTimeInMillis: () => 5000
      }
    );
  });
});
