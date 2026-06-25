import path from 'path';
import dotenv from 'dotenv';

const envPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), '../.env'),
];

dotenv.config({ path: envPaths, quiet: true });
