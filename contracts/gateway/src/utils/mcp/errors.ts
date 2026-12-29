export const getMappedMcpError = (error: Error, mcpErrors: string[]) => {
  const errorName = Object.getPrototypeOf(error)?.constructor?.name;

  if (!mcpErrors.includes(errorName) && !mcpErrors.includes(error.name)) {
    return undefined;
  }

  return {
    message: error.message,
    name: errorName
  };
};
