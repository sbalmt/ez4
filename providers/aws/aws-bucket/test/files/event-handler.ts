import type { Bucket } from '@ez4/storage';

export const handle = (request: Bucket.Incoming) => {
  if (request.bucketName !== 'test-bucket' || request.objectKey !== 'test.txt' || request.objectSize !== 5) {
    throw new Error('Unexpected bucket event.');
  }
};
