import { useEffect, useState } from 'react';

export type RouteId = 'dashboard' | 'projects' | 'tasks' | 'team' | 'settings';

const KNOWN: RouteId[] = ['dashboard', 'projects', 'tasks', 'team', 'settings'];

export function parseHash(): RouteId {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return (KNOWN as string[]).includes(raw) ? (raw as RouteId) : 'dashboard';
}

/** Subscribe to hash changes; returns the active route id. */
export function useHashRoute(): RouteId {
  const [route, setRoute] = useState<RouteId>(parseHash);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return route;
}

export function navigate(path: RouteId | 'accept-invite'): void {
  window.location.hash = `/${path}`;
}
