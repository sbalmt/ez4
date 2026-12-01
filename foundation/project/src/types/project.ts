import type { ArchitectureType, LogLevel, RuntimeType } from '@ez4/project';
import type { AnyObject } from '@ez4/utils';
import type { LinkedVariables } from './service';

export type ProjectOptions = {
  /**
   * Prefix to be used as part of the resource names.
   * Default is: `ez4`
   */
  prefix?: string;

  /**
   * Project name that's combined with the `prefix` and `branchName`.
   */
  projectName: string;

  /**
   * Branch to be used as part of the resource names.
   */
  branchName?: string;

  /**
   * Determine whether the deployment must be confirmed before proceeding.
   * Default is: `true`
   */
  confirmMode?: boolean;

  /**
   * Determine whether the debug mode is active for the project. (Same as the `--debug` CLI option)
   * Default is: `false`
   */
  debugMode?: boolean;

  /**
   * Determines whether the serve and test commands must use the `localOptions`. (Same as the `--local` CLI option)
   * Default is: `false`
   */
  localMode?: boolean;

  /**
   * Determines whether the serve and test commands must reset local resources. (Same as the `--reset` CLI option)
   * Default is: `false`
   */
  resetMode?: boolean;

  /**
   * Set a custom `package.json` location relative to the project workspace.
   * All providers are automatically loaded from this custom package location.
   */
  packageFile?: string;

  /**
   * Set a custom `tsconfig.json` location relative to the project workspace.
   */
  tsconfigFile?: string;

  /**
   * List of source files or glob patterns containing declarative resources.
   */
  sourceFiles: string[];

  /**
   * Configuration for the project state.
   */
  stateFile: ProjectStateOptions;

  /**
   * Configuration for imported project references.
   */
  references?: Record<string, ProjectReferenceOptions>;

  /**
   * Configuration for custom providers.
   * All custom providers are automatically loaded from the specified package names.
   */
  customProviders?: ProjectCustomProviders;

  /**
   * Options for bundling deployment artifacts.
   */
  bundleOptions?: ProjectBundleOptions;

  /**
   * Options for deployment and releases.
   */
  deployOptions?: ProjectDeployOptions;

  /**
   * Options for serving the local development.
   */
  serveOptions?: ProjectServeOptions;

  /**
   * Options for watching the local development.
   */
  watchOptions?: ProjectWatchOptions;

  /**
   * Options for local development.
   */
  localOptions?: Record<string, AnyObject>;

  /**
   * Options for local development tests.
   */
  testOptions?: Record<string, AnyObject>;

  /**
   * Default options associated to all services.
   */
  defaultOptions?: ProjectDefaultOptions;

  /**
   * Variables associated to all services.
   */
  variables?: LinkedVariables;

  /**
   * Tags associated to all services.
   */
  tags?: Record<string, string>;
};

export type ProjectBundleOptions = {
  /**
   * Custom file to use as the wrapper of bundled function entrypoints.
   * The generated provider entrypoint is available through `ez4:entrypoint`.
   *
   * Import it dynamically after initialization to defer loading the application.
   * Dependencies statically imported by the wrapper may initialize earlier.
   *
   * @example
   * ```ts
   * export const providerEntrypoint = async (...args: unknown[]) => {
   *
   *   // Custom code ...
   *
   *   // @ts-expect-error EZ4 provides this virtual module during deployment bundling.
   *   const { providerEntrypoint } = await import('ez4:entrypoint');
   *
   *   return providerEntrypoint(...args);
   * };
   * ```
   */
  entrypointFile?: string;
};

/**
 * Project state options.
 */
export type ProjectStateOptions = {
  /**
   * Determines whether the state file is stored remotely.
   * Default is: `false`
   */
  remote?: boolean;

  /**
   * Path to the state file (don't specify the file extension).
   */
  path: string;
};

export type ProjectReferenceOptions = {
  /**
   * Project options file path.
   */
  projectFile: string;
};

export type ProjectCustomProviders = {
  /**
   * Specify all the custom provider packages.
   */
  packages: string[];
};

export type ProjectDeployOptions = {
  /**
   * Determines whether this project is skipped during deployment.
   */
  disabled?: boolean;

  /**
   * Determines the maximum amount of resources changes at the same time.
   * Default is: `25`
   */
  maxConcurrency?: number;

  /**
   * Variables associated to resources durng deployment.
   */
  variables?: LinkedVariables;

  /**
   * Specify the deployment release.
   */
  release?: ProjectDeployReleaseOptions;
};

export type ProjectDeployReleaseOptions = {
  /**
   * Version attached to the resources during the deployment.
   */
  version: string;

  /**
   * Name of the environment variable to hold the latest release version.
   */
  variableName?: string;

  /**
   * Name of the tag to hold the latest release version.
   */
  tagName?: string;
};

export type ProjectServeOptions = {
  /**
   * Determines whether this project is skipped during serve.
   */
  disabled?: boolean;

  /**
   * Port to run the local development service.
   * Default is: `3734`
   */
  localPort?: number;

  /**
   * Host to run the local development server.
   * Default is: `localhost`
   */
  localHost?: string;

  /**
   * Variables active when serving the project.
   */
  variables?: LinkedVariables;
};

export type ProjectWatchOptions = {
  /**
   * Glob patterns allowing additional paths to be watched, relative to the project workspace.
   */
  additionalPaths: string[];
};

export type ProjectDefaultOptions = {
  /**
   * Default log level for all handlers.
   */
  logLevel?: LogLevel;

  /**
   * Default log retention (in days) for all handlers.
   */
  logRetention?: number;

  /**
   * Default architecture for all handlers.
   */
  architecture?: ArchitectureType;

  /**
   * Default runtime for all handlers.
   */
  runtime?: RuntimeType;

  /**
   * Default amount of memory available (in megabytes) for all handlers.
   */
  memory?: number;
};
