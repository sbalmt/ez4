export const parseJsonMessage = (body?: Buffer) => {
  try {
    if (!body) {
      throw new Error('Missing request body.');
    }

    return JSON.parse(body.toString());
  } catch (error) {
    if (error instanceof Error) {
      return error;
    }

    return new Error(String(error));
  }
};
