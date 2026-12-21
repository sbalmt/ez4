import type { MetadataReflection } from '@ez4/project/library';
import type { GeneratorInput } from '../utils/graph';

import { isVaultService } from '@ez4/vault/library';

import { getSubgraphOutput } from '../utils/graph';
import { getEdgeStyle, getNodeStyle } from '../utils/theme';
import { ThemeColor } from '../common/theme';

export const getVaultNodes = (metadata: MetadataReflection) => {
  return getSubgraphOutput('Vaults', metadata, {
    styles: [`classDef ez4Vault ${getNodeStyle(ThemeColor.Vault)}`, `classDef ez4VaultEdge ${getEdgeStyle(ThemeColor.Vault)}`],
    generator: ({ name, resource }) => {
      if (isVaultService(resource)) {
        return {
          shape: `${name}@{ shape: notch-rect, label: "${resource.name}" }`,
          style: `class ${name} ez4Vault`
        };
      }

      return undefined;
    }
  });
};

export const getVaultEdges = (id: string, target: GeneratorInput, source: GeneratorInput) => {
  if (isVaultService(target.resource)) {
    return {
      edge: `${target.name} ${id}@--> ${source.name}`,
      style: `class ${id} ez4VaultEdge`
    };
  }

  return undefined;
};
