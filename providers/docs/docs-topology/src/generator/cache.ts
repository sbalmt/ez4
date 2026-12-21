import type { MetadataReflection } from '@ez4/project/library';
import type { GeneratorInput } from '../utils/graph';

import { isCacheService } from '@ez4/cache/library';

import { getSubgraphOutput } from '../utils/graph';
import { getEdgeStyle, getNodeStyle } from '../utils/theme';
import { ThemeColor } from '../common/theme';

export const getCacheNodes = (metadata: MetadataReflection) => {
  return getSubgraphOutput('Caches', metadata, {
    styles: [`classDef ez4Cache ${getNodeStyle(ThemeColor.Cache)}`, `classDef ez4CacheEdge ${getEdgeStyle(ThemeColor.Cache)}`],
    generator: ({ name, resource }) => {
      if (isCacheService(resource)) {
        return {
          shape: `${name}@{ shape: cyl, label: "${resource.name}" }`,
          style: `class ${name} ez4Cache`
        };
      }

      return undefined;
    }
  });
};

export const getCacheEdges = (id: string, target: GeneratorInput, source: GeneratorInput) => {
  if (isCacheService(target.resource)) {
    return {
      edge: `${target.name} ${id}@--> ${source.name}`,
      style: `class ${id} ez4CacheEdge`
    };
  }

  return undefined;
};
