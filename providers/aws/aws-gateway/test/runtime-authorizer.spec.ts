import type { EntryStates } from '@ez4/state';

import { deepEqual, equal } from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

import { createAuthorizerFunction } from '@ez4/aws-gateway';
import { ArchitectureType, RuntimeType } from '@ez4/project';
import { createLogGroup } from '@ez4/aws-logs';
import { createRole } from '@ez4/aws-identity';
import { SchemaType } from '@ez4/schema';

import { mockStepContext } from './common/context';
import { getRoleDocument } from './common/role';

describe('gateway authorizer runtime', { timeout: 60000 }, () => {
  it('assert :: bundles and runs an authorizer', async () => {
    const state: EntryStates = {};

    const role = createRole(state, [], {
      roleName: 'ez4-test-gateway-authorizer-runtime-role',
      roleDocument: getRoleDocument()
    });

    const logs = createLogGroup(state, {
      groupName: 'ez4-test-gateway-authorizer-runtime-logs',
      retention: 1
    });

    const resource = createAuthorizerFunction(state, role, logs, {
      functionName: 'ez4-test-gateway-authorizer-runtime',
      projectName: 'ez4-test',
      projectPrefix: 'ez4',
      projectBranch: '',
      architecture: ArchitectureType.Arm,
      runtime: RuntimeType.Node24,
      variables: [],
      memory: 128,
      timeout: 5,
      workspacePath: process.cwd(),
      authorizer: {
        sourceFile: join('test/files', 'authorizer-handler.ts'),
        functionName: 'authorize',
        dependencies: []
      },
      headersSchema: {
        type: SchemaType.Object,
        properties: {
          authorization: {
            type: SchemaType.String
          }
        }
      }
    });

    const [bundle] = await resource.parameters.getFunctionBundle(mockStepContext());

    const { authorizerEntrypoint } = await import(pathToFileURL(bundle).href);

    const response = await authorizerEntrypoint(
      {
        methodArn: 'arn:aws:execute-api:region:account:api/$default/POST/mcp',
        headers: {
          authorization: 'token'
        },
        requestContext: {
          timeEpoch: Date.now(),
          http: {
            method: 'POST',
            path: '/mcp'
          }
        }
      },
      {
        invokedFunctionArn: 'arn:aws:lambda:authorizer',
        awsRequestId: 'authorizer-request-1',
        getRemainingTimeInMillis: () => 5000
      }
    );

    equal(response.policyDocument.Statement[0].Effect, 'Allow');

    const { traceId, ...authorizerContext } = response.context ?? {};

    equal(typeof traceId, 'string');

    deepEqual(authorizerContext, {
      permissions: '[]',
      identity: JSON.stringify({
        user: 'user-1'
      })
    });
  });
});
