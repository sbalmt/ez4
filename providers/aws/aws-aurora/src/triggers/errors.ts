export class UnsupportedPaginationModeError extends Error {
  constructor(public mode: string) {
    super(`Aurora doesn't support '${mode}' pagination mode.`);
  }
}

export class InvalidReplicaCountError extends Error {
  constructor(public replicas: number) {
    super(`Aurora supports up to 15 read replicas; received ${replicas}.`);
  }
}
