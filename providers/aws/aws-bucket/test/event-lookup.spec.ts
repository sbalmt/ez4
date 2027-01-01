import type { EntryState, StepContext } from '@ez4/state';

import { equal, throws } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getBucketEventFunctionAliasArn } from '@ez4/aws-bucket';
import { FunctionDefaults, FunctionServiceType } from '@ez4/aws-function';
import { IncompleteResourceError } from '@ez4/aws-common';

const getContext = (...entryIds: string[]) => {
  const entries = entryIds.map((entryId) => ({
    type: FunctionServiceType,
    result: { functionArn: `arn-${entryId}` },
    dependencies: [],
    parameters: {},
    entryName: entryId,
    entryId
  }));

  return { getDependencies: () => entries as EntryState[] } as unknown as StepContext;
};

describe('bucket event function lookup', () => {
  it('assert :: find by entry id', () => {
    equal(getBucketEventFunctionAliasArn('service', 'b', getContext('a', 'b')), `arn-b:${FunctionDefaults.AliasName}`);
  });

  it('assert :: find by scoped entry id', () => {
    equal(getBucketEventFunctionAliasArn('service', 'b', getContext('scope:a', 'scope:b')), `arn-scope:b:${FunctionDefaults.AliasName}`);
  });

  it('assert :: fail for unknown entry id', () => {
    throws(() => getBucketEventFunctionAliasArn('service', 'b', getContext('scope:a', 'scope:ab')), IncompleteResourceError);
  });
});
