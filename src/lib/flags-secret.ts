const envSecret = process.env.FLAGS_SECRET?.trim();

if (!envSecret) {
  throw new Error('Missing FLAGS_SECRET environment variable.');
}

export const flagsSecret = envSecret;
