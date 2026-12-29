import type { Node, SymbolDisplayPart, Symbol, TypeChecker } from 'typescript';

import {
  ScriptTarget,
  createSourceFile,
  getJSDocCommentsAndTags,
  getLeadingCommentRanges,
  getTextOfJSDocComment,
  isJSDoc
} from 'typescript';

export const getNodeDocumentation = (node: Node, checker: TypeChecker) => {
  const symbol = checker.getSymbolAtLocation(node);

  if (symbol) {
    return getSymbolCommentDocumentation(symbol, checker);
  }

  return getNodeCommentDocumentation(node);
};

const getSymbolCommentDocumentation = (symbol: Symbol, checker: TypeChecker) => {
  const commentParts = symbol.getDocumentationComment(checker);
  const tagParts = symbol.getJsDocTags(checker);

  const getTextDocumentation = (parts: readonly SymbolDisplayPart[]) => {
    return parts.filter(({ kind }) => kind === 'text').map(({ text }) => text);
  };

  const description = getTextDocumentation(commentParts).join('\n');

  const tags = tagParts.map(({ name, text }) => {
    return {
      name,
      text: text && getTextDocumentation(text).join('')
    };
  });

  return {
    ...(description && { description }),
    ...(tags.length && { tags })
  };
};

const getNodeCommentDocumentation = (node: Node) => {
  const sourceFile = node.getSourceFile();

  if (!sourceFile) {
    return undefined;
  }

  const comments = getLeadingCommentRanges(sourceFile.text, node.getFullStart()) ?? [];

  for (const comment of comments) {
    const text = sourceFile.text.slice(comment.pos, comment.end);

    if (!text.startsWith('/**')) {
      continue;
    }

    const document = createSourceFile('tsdocs.ts', `${text}\ndeclare const value: unknown;`, ScriptTarget.Latest, true);
    const jsDoc = getJSDocCommentsAndTags(document.statements[0]).find(isJSDoc);

    if (!jsDoc) {
      continue;
    }

    const description = getTextOfJSDocComment(jsDoc.comment);

    const tags = jsDoc.tags?.map(({ tagName, comment }) => ({
      name: tagName.text,
      text: getTextOfJSDocComment(comment)
    }));

    return {
      ...(description && { description }),
      ...(tags?.length && { tags })
    };
  }

  return undefined;
};
