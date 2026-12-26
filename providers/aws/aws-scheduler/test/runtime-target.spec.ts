import type { EntryStates } from '@ez4/state';

import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

import { createTargetFunction } from '@ez4/aws-scheduler';
import { ArchitectureType, RuntimeType } from '@ez4/project';
import { createLogGroup } from '@ez4/aws-logs';
import { createRole } from '@ez4/aws-identity';
import { SchemaType } from '@ez4/schema';

import { mockStepContext } from './common/context';
import { getRoleDocument } from './common/role';

describe('scheduler target runtime', { timeout: 60000 }, () => {
  it('assert :: bundles and runs a scheduler handler', async () => {
    const state: EntryStates = {};

    const role = createRole(state, [], {
      roleName: 'ez4-test-scheduler-target-runtime-role',
      roleDocument: getRoleDocument()
    });

    const logs = createLogGroup(state, {
      groupName: 'ez4-test-scheduler-target-runtime-logs',
      retention: 1
    });

    const resource = createTargetFunction(state, role, logs, {
      functionName: 'ez4-test-scheduler-target-runtime',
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
          value: {
            type: SchemaType.Number
          }
        }
      }
    });

    const [bundle] = await resource.parameters.getFunctionBundle(mockStepContext());

    const { cronEventEntrypoint } = await import(pathToFileURL(bundle).href);

    await cronEventEntrypoint(
      {
        event: {
          value: 42
        }
      },
      {
        invokedFunctionArn: 'arn:aws:lambda:scheduler-target',
        awsRequestId: 'scheduler-request-1',
        getRemainingTimeInMillis: () => 5000
      }
    );
  });
});
