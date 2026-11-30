import { Logger } from '@nestjs/common';
import axios from 'axios';
import { validateEnv } from '../database/config.schema';

const logger = new Logger('Configuration');

export const configCache = new Map<string, unknown>();

export default () => Object.fromEntries(configCache);

const toEnvKey = (key: string): string =>
  key.replace(/[.-]/g, '_').toUpperCase();

export const AppConfig = (key: string): any =>
  configCache.get(key) ?? process.env[toEnvKey(key)];

const applyToCacheAndEnv = (entries: Record<string, unknown>): void => {
  const present = Object.entries(entries).filter(([, v]) => v != null);
  const incoming = Object.fromEntries(
    present.map(([k, v]) => [toEnvKey(k), String(v)]),
  );

  // throws before anything is changed
  const validated = validateEnv({ ...process.env, ...incoming });

  configCache.clear();
  for (const [key, value] of present) {
    configCache.set(key, value);
  }

  for (const [key, value] of Object.entries(validated)) {
    if (value !== undefined) process.env[key] = String(value);
  }
};

export const requestConfig = async (): Promise<Record<string, unknown>> => {
  const isDev = (process.env.ENVIRONMENT || 'dev') === 'dev';

  const url = isDev
    ? 'https://domain-config-server.onrender.com/task-m-dev/main/dev'
    : process.env.CONFIG_SERVER_URI || '';

  const auth = isDev
    ? { username: 'dev', password: 'dev-pass' }
    : {
        username: process.env.CONFIG_SERVER_USERNAME || '',
        password: process.env.CONFIG_SERVER_PASSWORD || '',
      };

  if (!url) {
    throw new Error('CONFIG_SERVER_URI is not set.');
  }

  const response = await axios.get(url, { timeout: 60000, auth });
  const sources = response.data?.propertySources ?? [];
  const merged: Record<string, unknown> = {};

  // highest priority comes first, so merge in reverse
  for (let i = sources.length - 1; i >= 0; i--) {
    Object.assign(merged, sources[i]?.source ?? {});
  }

  if (Object.keys(merged).length === 0) {
    throw new Error(`Config server returned no properties: ${url}`);
  }

  return merged;
};

export const fetchConfig = async (): Promise<void> => {
  const entries = await requestConfig();
  applyToCacheAndEnv(entries);
  logger.log(`Loaded ${Object.keys(entries).length} config keys.`);
};

export const refetchConfig = async (): Promise<void> => {
  try {
    await fetchConfig();
  } catch (error) {
    logger.error(
      `Error re-fetching configuration: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
};
