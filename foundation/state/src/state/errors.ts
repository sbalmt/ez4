export class EntriesNotFoundError extends Error {
  constructor() {
    super(`No entries were given for the operation.`);
  }
}

export class EntryNotFoundError extends Error {
  constructor(public entryName: string) {
    super(`Entry ${entryName} does not exists.`);
  }
}

export class HandlerNotFoundError extends Error {
  constructor(
    public entryType: string,
    public entryName: string
  ) {
    super(`No handler found for type ${entryType}, unable to manage entry ${entryName}.`);
  }
}

export class DependencyNotFoundError extends Error {
  constructor(
    public entryName: string,
    public dependencyName: string
  ) {
    super(`Dependency ${dependencyName} linked to entry ${entryName} does not exists.`);
  }
}

export class ConnectionNotFoundError extends Error {
  constructor(
    public entryName: string,
    public connectionName: string
  ) {
    super(`Connection ${connectionName} linked to entry ${entryName} does not exists.`);
  }
}

export class CircularDependencyError extends Error {
  constructor(
    public entryName: string,
    public dependencyName: string
  ) {
    super(`Circular dependency between ${dependencyName} and ${entryName} entries.`);
  }
}

export class DuplicateEntryError extends Error {
  constructor(public entryName: string) {
    super(`Entry ${entryName} already exists.`);
  }
}

export class CorruptedEntryMapError extends Error {
  constructor(
    public entryName: string,
    public entryKey: string
  ) {
    super(`Entry key '${entryKey}' doesn't match the expected entry (${entryName}) id.`);
  }
}

export class CorruptedStateReferences extends Error {
  constructor(
    public expectedLength: number,
    public consumedLength: number
  ) {
    super(`Only ${consumedLength} of ${expectedLength} references were found.`);
  }
}

export class SkipEntryDeletionError extends Error {
  constructor(public entryName: string) {
    super(`Skipping deletion of entry '${entryName}' due to previous failures or warnings.`);
  }
}

export class SkipFailedEntryDependencyError extends Error {
  constructor(public entryName: string) {
    super(`Skipping entry '${entryName}' due to dependency failures.`);
  }
}
