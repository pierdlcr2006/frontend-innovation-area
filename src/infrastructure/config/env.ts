/**
 * Project Environment Configuration
 */

interface EnvConfig {
  APP_NAME: string;
  APP_VERSION: string;
  API_URL: string;
  ENV: 'development' | 'staging' | 'production';
  ENABLE_DEVTOOLS: boolean;
  LOG_LEVEL: 'debug' | 'info' | 'warn' | 'error';
}

const requiredEnvVars: string[] = [
  'VITE_APP_NAME',
  'VITE_APP_VERSION',
  'VITE_API_URL',
  'VITE_ENV',
];

/**
 * Validates that all required environment variables are present at startup.
 */
const validateEnv = (): void => {
  const missing = requiredEnvVars.filter((key) => !import.meta.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}. ` +
      `Check your .env file or environment settings.`
    );
  }
};

validateEnv();

/**
 * Exported environment configuration object.
 * Parses strings into appropriate types (e.g., booleans).
 */
export const env: EnvConfig = {
  APP_NAME: import.meta.env.VITE_APP_NAME,
  APP_VERSION: import.meta.env.VITE_APP_VERSION,
  API_URL: import.meta.env.VITE_API_URL,
  ENV: import.meta.env.VITE_ENV,
  ENABLE_DEVTOOLS: import.meta.env.VITE_ENABLE_DEVTOOLS === 'true',
  LOG_LEVEL: import.meta.env.VITE_LOG_LEVEL ?? 'info',
};

export default env;
