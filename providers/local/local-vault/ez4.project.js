/**
 * @type {import('@ez4/project').ProjectOptions}
 */
export default {
  prefix: 'ez4',
  projectName: 'local-vault',
  sourceFiles: ['./test/files/vault.ts'],
  customProviders: {
    packages: ['@ez4/local-vault']
  },
  stateFile: {
    path: 'ez4-state'
  }
};
