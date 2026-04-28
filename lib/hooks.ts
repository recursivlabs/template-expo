/**
 * Reusable hooks for fetching data from the Recursiv SDK.
 * Each hook reads the current user's authenticated SDK from useAuth() — every
 * call acts as that user. AI coding assistants: copy these patterns when
 * building new features.
 */
import * as React from 'react';
import { useAuth } from './auth';

/**
 * Fetch discoverable agents from the platform.
 * Returns { agents, loading, error }.
 */
export function useAgents(limit = 20) {
  const { sdk } = useAuth();
  const [agents, setAgents] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!sdk) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await sdk.agents.listDiscoverable({ limit });
        if (!cancelled) setAgents(res.data || []);
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Failed to fetch agents');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [sdk, limit]);

  return { agents, loading, error };
}

/**
 * Fetch posts from the Live Feed.
 * Returns { posts, loading, error }.
 */
export function usePosts(limit = 20) {
  const { sdk } = useAuth();
  const [posts, setPosts] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!sdk) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await sdk.posts.list({ limit });
        if (!cancelled) setPosts(res.data || []);
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Failed to fetch posts');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [sdk, limit]);

  return { posts, loading, error };
}

/**
 * Fetch communities.
 * Returns { communities, loading, error }.
 */
export function useCommunities(limit = 20) {
  const { sdk } = useAuth();
  const [communities, setCommunities] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!sdk) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await sdk.communities.list({ limit });
        if (!cancelled) setCommunities(res.data || []);
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Failed to fetch communities');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [sdk, limit]);

  return { communities, loading, error };
}
