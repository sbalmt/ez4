import type { EntryStates } from '@ez4/state';

import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

import { createBucketEventFunction } from '@ez4/aws-bucket';
import { ArchitectureType, RuntimeType } from '@ez4/project';
import { createLogGroup } from '@ez4/aws-logs';
import { createRole } from '@ez4/aws-identity';

import { mockStepContext } from './common/context';
import { getRoleDocument } from './common/role';

describe('bucket event runtime', { timeout: 60000 }, () => {
  it('assert :: bundles and runs an object event handler', async () => {
    const state: EntryStates = {};

    const role = createRole(state, [], {
      roleName: 'ez4-test-bucket-event-runtime-role',
      roleDocument: getRoleDocument()
    });

    const logs = createLogGroup(state, {
      groupName: 'ez4-test-bucket-event-runtime-logs',
      retention: 1
    });

    const resource = createBucketEventFunction(state, role, logs, {
      functionName: 'ez4-test-bucket-event-runtime',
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
      }
    });

    const [bundle] = await resource.parameters.getFunctionBundle(mockStepContext());

    const { s3EventEntrypoint } = await import(pathToFileURL(bundle).href);

    await s3EventEntrypoint(
      {
        Records: [
          {
            eventName: 'ObjectCreated:Put',
            s3: {
              bucket: { name: 'test-bucket' },
              object: { key: 'test.txt', size: 5 }
            }
          }
        ]
      },
      {
        invokedFunctionArn: 'arn:aws:lambda:bucket-event',
        awsRequestId: 'bucket-request-1',
        getRemainingTimeInMillis: () => 5000
      }
    );
  });
});
