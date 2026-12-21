import type { Vault } from '@ez4/vault';

// @ts-expect-error The vault must declare its secrets.
export declare class TestVault extends Vault.Service {}
