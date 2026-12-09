import type { Arn, OperationLogLine } from '@ez4/aws-common';
import type { StepContext, StepHandler } from '@ez4/state';
import type { CertificateState, CertificateResult, CertificateParameters } from './types';

import { applyTagUpdates, CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare } from '@ez4/utils';

import { isCertificateInUse, createCertificate, deleteCertificate, tagCertificate, untagCertificate } from './client';
import { CertificateServiceName } from './types';
import { CertificateDeletionDeniedError } from './errors';

export const getCertificateHandler = (): StepHandler<CertificateState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: CertificateState, current: CertificateState) => {
  return !!candidate.result && candidate.result.certificateArn === current.result?.certificateArn;
};

const previewResource = (candidate: CertificateState, current: CertificateState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const changes = deepCompare(target, source);

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.domainName
  };
};

const replaceResource = async (candidate: CertificateState, current: CertificateState) => {
  if (current.result) {
    throw new ReplaceResourceError(CertificateServiceName, candidate.entryId, current.entryId);
  }

  return createResource(candidate);
};

const createResource = (candidate: CertificateState): Promise<CertificateResult> => {
  const parameters = candidate.parameters;
  const domainName = parameters.domainName;

  return OperationLogger.logExecution(CertificateServiceName, domainName, 'creation', async (logger) => {
    const { certificateArn } = await createCertificate(logger, parameters);

    return {
      certificateArn
    };
  });
};

const updateResource = async (candidate: CertificateState, current: CertificateState) => {
  const { result, parameters } = candidate;
  const { domainName } = parameters;

  return OperationLogger.logExecution(CertificateServiceName, domainName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(CertificateServiceName, domainName);
    }

    await checkTagUpdates(logger, result.certificateArn, parameters, current.parameters);
  });
};

const rolloutResource = () => {
  return undefined;
};

const cleanupResource = () => {
  return undefined;
};

const deleteResource = async (current: CertificateState, context: StepContext) => {
  const { result, parameters } = current;
  const { domainName, allowDeletion } = parameters;

  if (result) {
    return OperationLogger.logExecution(CertificateServiceName, domainName, 'deletion', async (logger) => {
      if (!allowDeletion && !context.force) {
        throw new CertificateDeletionDeniedError(domainName);
      }

      const isInUse = await isCertificateInUse(logger, result.certificateArn);

      if (!isInUse) {
        await deleteCertificate(result.certificateArn, logger);
      }
    });
  }
};

const checkTagUpdates = async (
  logger: OperationLogLine,
  certificateArn: Arn,
  candidate: CertificateParameters,
  current: CertificateParameters
) => {
  await applyTagUpdates(
    candidate.tags,
    current.tags,
    (tags) => tagCertificate(logger, certificateArn, tags),
    (tags) => untagCertificate(logger, certificateArn, tags)
  );
};
