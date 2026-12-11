import type { PgTableRepository } from '@ez4/pgclient/library';
import type { EntryState } from '@ez4/state';

export const IntegrityServiceName = 'AWS:Aurora/Integrity';

export const IntegrityServiceType = 'aws:aurora.integrity';

export type IntegrityParameters = {
  getRepository: () => PgTableRepository;
  getDatabase: () => string;
};

export type IntegrityResult = {
  integrityHash: string;
  oldRepository?: PgTableRepository;
  database: string;
};

export type IntegrityState = EntryState & {
  type: typeof IntegrityServiceType;
  parameters: IntegrityParameters;
  result?: IntegrityResult;
};
