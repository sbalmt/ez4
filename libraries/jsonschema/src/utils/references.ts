import type { AnySchema } from '@ez4/schema';
import type { JsonSchemaContext } from '../types/context';

import { SchemaType } from '@ez4/schema';

import { ReferenceNotFoundError } from '../errors/reference';

export const collectJsonSchemaReferences = (schema: AnySchema, context: JsonSchemaContext) => {
  collectReferencedSchemas(schema, context);

  for (const identity of context.definitions) {
    if (!context.references[identity]) {
      throw new ReferenceNotFoundError(identity);
    }
  }
};

const collectReferencedSchemas = (schema: AnySchema, context: JsonSchemaContext) => {
  switch (schema.type) {
    case SchemaType.Union:
    case SchemaType.Tuple: {
      schema.elements.forEach((element) => {
        collectReferencedSchemas(element, context);
      });

      break;
    }

    case SchemaType.Array: {
      collectReferencedSchemas(schema.element, context);
      break;
    }

    case SchemaType.Reference: {
      context.definitions.add(schema.identity);
      break;
    }

    case SchemaType.Object: {
      if (schema.identity !== undefined) {
        context.references[schema.identity] = schema;
      }

      Object.values(schema.properties).forEach((property) => {
        collectReferencedSchemas(property, context);
      });

      if (schema.additional) {
        collectReferencedSchemas(schema.additional.property, context);
        collectReferencedSchemas(schema.additional.value, context);
      }

      break;
    }
  }
};
