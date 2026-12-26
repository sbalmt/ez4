import type { ProjectBundleOptions, ProjectDefaultOptions, ProjectDeployReleaseOptions } from '@ez4/project';
import type { AnyObject } from '@ez4/utils';
import type { LinkedVariables } from './service';

export type CommonOptions = {
  prefix: string;
  projectName: string;
  branchName: string;
  force?: boolean;
  debug?: boolean;
};

export type ImportOptions = CommonOptions & {
  scopeId: string;
  serviceAddress: string;
  deployDisabled?: boolean;
};

export type DeployOptions = CommonOptions & {
  scopeId: string;
  concurrency?: number;
  workspacePath: string;
  imports?: Record<string, ImportOptions>;
  release?: ProjectDeployReleaseOptions;
  defaults?: ProjectDefaultOptions;
  bundle?: ProjectBundleOptions;
  variables: LinkedVariables;
  tags?: Record<string, string>;
};

export type DestroyOptions = CommonOptions & {
  force?: boolean;
};

export type ServeOptions = CommonOptions & {
  workspacePath: string;
  serviceAddress: string;
  imports?: Record<string, ImportOptions>;
  localOptions: Record<string, AnyObject>;
  testOptions: Record<string, AnyObject>;
  variables: LinkedVariables;
  suppress?: boolean;
  reset?: boolean;
  local?: boolean;
  test?: boolean;
};
