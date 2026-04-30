import { Recursiv } from '@recursiv/sdk';

export const BASE_URL =
  process.env.EXPO_PUBLIC_RECURSIV_API_URL ||
  process.env.EXPO_PUBLIC_API_URL ||
  'https://api.recursiv.io/api/v1';

export const BASE_ORIGIN = BASE_URL.replace(/\/api\/v1$/, '');

export const ORG_ID = process.env.EXPO_PUBLIC_RECURSIV_ORG_ID || '';
export const PROJECT_ID = process.env.EXPO_PUBLIC_RECURSIV_PROJECT_ID || '';

/**
 * Build an SDK instance bound to a specific user's API key.
 *
 * Use this AFTER sign-up / sign-in. The user's per-user API key is created
 * by `auth.signUpAndCreateKey` (see lib/auth.tsx) and stored in secure-store
 * (or AsyncStorage on web). Every SDK call acts as that user — Recursiv
 * enforces ownership and access. There is no platform / god API key.
 */
export function createAuthedSdk(apiKey: string): Recursiv {
  return new Recursiv({
    apiKey,
    baseUrl: BASE_URL,
    timeout: 120_000,
  });
}
