import type { EntryState, StepContext } from '@ez4/state';

import { equal, throws } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CacheServiceType, getCachePolicyId } from '@ez4/aws-cloudfront';
import { IncompleteResourceError } from '@ez4/aws-common';

const getContext = (...entryIds: string[]) => {
  const entries = entryIds.map((entryId) => ({
    type: CacheServiceType,
    result: { policyId: `policy-${entryId}` },
    dependencies: [],
    parameters: {},
    entryName: entryId,
    entryId
  }));

  return { getDependencies: () => entries as EntryState[] } as unknown as StepContext;
};

describe('cloudfront :: cache policy lookup', () => {
  it('assert :: find by entry id', () => {
    equal(getCachePolicyId('service', 'b', getContext('a', 'b')), 'policy-b');
  });

  it('assert :: find by scoped entry id', () => {
    equal(getCachePolicyId('service', 'b', getContext('scope:a', 'scope:b')), 'policy-scope:b');
  });

  it('assert :: fail for unknown entry id', () => {
    throws(() => getCachePolicyId('service', 'b', getContext('scope:a', 'scope:ab')), IncompleteResourceError);
  });
});
