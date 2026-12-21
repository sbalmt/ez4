import type { ModuleInvocation } from '@ez4/emulator';
import type { Client } from '@ez4/vault';
import type { TestVault } from './vault';

export const makeInvoker = () => {
  return ({ invoke, request }: ModuleInvocation) => invoke(request);
};

export const readSecret = (_request: object, { vault }: { vault: Client<TestVault> }) => {
  return vault.read('token');
};

export const readMissingSecret = (_request: object, { vault }: { vault: Client<TestVault> }) => {
  // @ts-expect-error Verify undeclared names are rejected at runtime.
  return vault.read('missing');
};
