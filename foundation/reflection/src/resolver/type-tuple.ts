import type { Node, TupleTypeNode } from 'typescript';
import type { TypeTuple, EveryType } from '../types';
import type { ArrayState, Context, State } from './common';

import { isTupleTypeNode } from 'typescript';

import { getNodeDocumentation } from '../helpers/documentation';
import { isTypeObject, TypeName } from '../types';
import { getNewState } from './common';
import { tryTypes } from './types';

export const createTuple = (elements: EveryType[], state: ArrayState): TypeTuple => {
  const { spread } = state;

  return {
    type: TypeName.Tuple,
    ...(spread && { spread }),
    elements
  };
};

export const isTypeTuple = (node: Node): node is TupleTypeNode => {
  return isTupleTypeNode(node);
};

export const tryTypeTuple = (node: Node, context: Context, state: State) => {
  if (!isTupleTypeNode(node)) {
    return undefined;
  }

  const newState = getNewState({ types: state.types });
  const tupleTypes: EveryType[] = [];

  node.elements.forEach((element) => {
    const elementType = tryTypes(element, context, newState);

    if (elementType) {
      const documentation = getNodeDocumentation(element, context.checker);

      if (documentation && isTypeObject(elementType)) {
        elementType.description = documentation.description;
        elementType.tags = documentation.tags;
      }

      tupleTypes.push(elementType);
    }
  });

  return createTuple(tupleTypes, state);
};
