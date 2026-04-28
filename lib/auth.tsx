import * as React from 'react';
import { Platform } from 'react-native';
import { Recursiv } from '@recursiv/sdk';
import { BASE_URL, ORG_ID, createAuthedSdk } from './recursiv';

import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

// SecureStore doesn't work on web — fall back to AsyncStorage
const secureStorage = {
  getItemAsync: (key: string): Promise<string | null> =>
    Platform.OS === 'web' ? AsyncStorage.getItem(key) : SecureStore.getItemAsync(key),
  setItemAsync: (key: string, value: string): Promise<void> =>
    Platform.OS === 'web' ? AsyncStorage.setItem(key, value) : SecureStore.setItemAsync(key, value),
  deleteItemAsync: (key: string): Promise<void> =>
    Platform.OS === 'web' ? AsyncStorage.removeItem(key) : SecureStore.deleteItemAsync(key),
};

// Anonymous SDK — no API key. Used only for sign-up / sign-in.
const anonSdk = new Recursiv({ allowNoKey: true, baseUrl: BASE_URL });

// Scopes the per-user API key gets at sign-up. Match this to the resources
// your app actually uses. Add scopes as you add features. Bump AUTH_VERSION
// when scopes change to force re-auth.
const USER_KEY_SCOPES = [
  'users:read',
  'posts:read', 'posts:write',
  'communities:read', 'communities:write',
  'chat:read', 'chat:write',
  'agents:read', 'agents:write',
  'tags:read', 'tags:write',
  'commands:read', 'commands:write',
  'storage:read', 'storage:write',
  'organizations:read', 'organizations:write',
  'databases:read', 'databases:write',
  'memory:read', 'memory:write',
];

const KEYS = {
  apiKey: 'recursiv:api_key',
  user: 'recursiv:user',
  orgId: 'recursiv:org_id',
  version: 'recursiv:auth_version',
};

// Bump this when scopes change to force re-auth.
const AUTH_VERSION = '1';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  sdk: Recursiv | null;
  orgId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [authedSdk, setAuthedSdk] = React.useState<Recursiv | null>(null);
  const [orgId, setOrgId] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  // Restore session on mount
  React.useEffect(() => {
    (async () => {
      try {
        const storedVersion = await secureStorage.getItemAsync(KEYS.version);
        if (storedVersion !== AUTH_VERSION) {
          await clearStorage();
          await secureStorage.setItemAsync(KEYS.version, AUTH_VERSION);
          setIsLoading(false);
          return;
        }

        const [storedApiKey, storedUser, storedOrgId] = await Promise.all([
          secureStorage.getItemAsync(KEYS.apiKey),
          secureStorage.getItemAsync(KEYS.user),
          secureStorage.getItemAsync(KEYS.orgId),
        ]);

        if (storedApiKey && storedUser) {
          const sdk = createAuthedSdk(storedApiKey);
          try {
            await sdk.users.me();
            setAuthedSdk(sdk);
            setUser(JSON.parse(storedUser));
            setOrgId(storedOrgId);
          } catch {
            await clearStorage();
          }
        }
      } catch {
        await clearStorage();
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  async function clearStorage() {
    await Promise.all([
      secureStorage.deleteItemAsync(KEYS.apiKey),
      secureStorage.deleteItemAsync(KEYS.user),
      secureStorage.deleteItemAsync(KEYS.orgId),
    ]).catch(() => {});
  }

  const signUp = React.useCallback(async (name: string, email: string, password: string) => {
    const result = await anonSdk.auth.signUpAndCreateKey(
      { name, email, password },
      {
        name: `app-session-${Date.now()}`,
        scopes: [...USER_KEY_SCOPES],
        organizationId: ORG_ID,
      },
    );

    const sdk = createAuthedSdk(result.apiKey);
    const authUser: AuthUser = {
      id: result.user?.id || '',
      name: result.user?.name || name,
      email: result.user?.email || email,
      image: result.user?.image ?? null,
    };

    await Promise.all([
      secureStorage.setItemAsync(KEYS.apiKey, result.apiKey),
      secureStorage.setItemAsync(KEYS.user, JSON.stringify(authUser)),
      secureStorage.setItemAsync(KEYS.orgId, ORG_ID),
      secureStorage.setItemAsync(KEYS.version, AUTH_VERSION),
    ]);

    setAuthedSdk(sdk);
    setUser(authUser);
    setOrgId(ORG_ID);
  }, []);

  const signIn = React.useCallback(async (email: string, password: string) => {
    const result = await anonSdk.auth.signInAndCreateKey(
      { email, password },
      {
        name: `app-session-${Date.now()}`,
        scopes: [...USER_KEY_SCOPES],
        organizationId: ORG_ID,
      },
    );

    const sdk = createAuthedSdk(result.apiKey);
    const authUser: AuthUser = {
      id: result.user?.id || '',
      name: result.user?.name || '',
      email: result.user?.email || email,
      image: result.user?.image ?? null,
    };

    await Promise.all([
      secureStorage.setItemAsync(KEYS.apiKey, result.apiKey),
      secureStorage.setItemAsync(KEYS.user, JSON.stringify(authUser)),
      secureStorage.setItemAsync(KEYS.orgId, ORG_ID),
      secureStorage.setItemAsync(KEYS.version, AUTH_VERSION),
    ]);

    setAuthedSdk(sdk);
    setUser(authUser);
    setOrgId(ORG_ID);
  }, []);

  const signOut = React.useCallback(async () => {
    await clearStorage();
    setUser(null);
    setAuthedSdk(null);
    setOrgId(null);
  }, []);

  const value = React.useMemo(
    () => ({
      user,
      sdk: authedSdk,
      orgId,
      isLoading,
      isAuthenticated: !!user,
      signUp,
      signIn,
      signOut,
    }),
    [user, authedSdk, orgId, isLoading, signUp, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
