import { isIP } from 'node:net';

const MIN_PORT = 1;
const MAX_PORT = 65535;

export function getMongoURI(username: string, password: string, host: string, port: number, databaseName: string): string {
  const ipVersion = isIP(host);

  if (!username.trim() || !password.trim() || !ipVersion ||
    !Number.isInteger(port) || port < MIN_PORT || port > MAX_PORT ||
    !/^[a-zA-Z0-9_-]+$/.test(databaseName)) {
    throw new Error('Invalid MongoDB connection settings');
  }

  const address = ipVersion === 6 ? `[${host}]` : host;
  return `mongodb://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${address}:${port}/${databaseName}?authSource=admin`;
}
