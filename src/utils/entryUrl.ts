export type HepaiPluginAppId = 'hepai-client' | 'hepai-admin';

export type HepaiEntryMode = 'client' | 'admin';
export type DingTalkShellMode = 'desktop' | 'mobile';

export interface ResolvedAppEntry {
  app: HepaiPluginAppId | null;
  standalone: boolean;
  mode: HepaiEntryMode | null;
  shell: DingTalkShellMode;
}

const CLIENT_ALIASES = new Set(['client', 'c', 'hepai-client', 'employee']);
const ADMIN_ALIASES = new Set(['admin', 'b', 'hepai-admin', 'hrd']);

export const resolveAppEntryFromUrl = (location: Pick<Location, 'search' | 'pathname'> = window.location): ResolvedAppEntry => {
  const params = new URLSearchParams(location.search);
  const entry = (params.get('entry') ?? params.get('app') ?? '').toLowerCase();
  const path = location.pathname.replace(/\/+$/, '').toLowerCase();

  let mode: HepaiEntryMode | null = null;
  if (CLIENT_ALIASES.has(entry) || path === '/client' || path === '/c') {
    mode = 'client';
  } else if (ADMIN_ALIASES.has(entry) || path === '/admin' || path === '/b') {
    mode = 'admin';
  }

  const standalone =
    params.get('standalone') === '1'
    || params.get('mode') === 'direct'
    || path.startsWith('/direct');

  return {
    app: mode === 'client' ? 'hepai-client' : mode === 'admin' ? 'hepai-admin' : null,
    standalone: standalone && mode !== null,
    mode,
    shell: resolveShellModeFromUrl(location),
  };
};

export const resolveShellModeFromUrl = (
  _location: Pick<Location, 'search'> = typeof window !== 'undefined' ? window.location : { search: '' },
  _viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1024,
): DingTalkShellMode => 'desktop';

export const shouldForceClientOnboardingGuide = (
  location: Pick<Location, 'search'> = typeof window !== 'undefined' ? window.location : { search: '' },
) => {
  const params = new URLSearchParams(location.search);
  return params.get('guide') === '1' || params.get('onboarding') === 'welcome';
};

export const stripClientOnboardingGuideParam = (
  location: Pick<Location, 'pathname' | 'search' | 'hash'> = typeof window !== 'undefined' ? window.location : { pathname: '/', search: '', hash: '' },
) => {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(location.search);
  if (!params.has('guide') && params.get('onboarding') !== 'welcome') return;
  params.delete('guide');
  params.delete('onboarding');
  const search = params.toString();
  const next = `${location.pathname}${search ? `?${search}` : ''}${location.hash}`;
  window.history.replaceState(null, '', next);
};

export const buildClientDemoResetUrl = (origin?: string) => {
  const resolvedOrigin = origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  return `${resolvedOrigin}/?entry=client&guide=1`;
};

export const buildClientEntryUrl = (options?: { standalone?: boolean; mobile?: boolean; origin?: string; guide?: boolean }) => {
  const origin = options?.origin ?? window.location.origin;
  const params = new URLSearchParams({ entry: 'client' });
  if (options?.guide !== false) params.set('guide', '1');
  if (options?.standalone) params.set('standalone', '1');
  if (options?.mobile) params.set('shell', 'mobile');
  return `${origin}/?${params.toString()}`;
};

export const buildAdminEntryUrl = (options?: { standalone?: boolean; origin?: string }) => {
  const origin = options?.origin ?? window.location.origin;
  const params = new URLSearchParams({ entry: 'admin' });
  if (options?.standalone) params.set('standalone', '1');
  return `${origin}/?${params.toString()}`;
};

export const buildDemoShareUrl = (origin?: string) => buildClientDemoResetUrl(origin);

export const isCanonicalDemoEntryUrl = (
  location: Pick<Location, 'search' | 'pathname'> = typeof window !== 'undefined' ? window.location : { search: '', pathname: '/' },
) => {
  const params = new URLSearchParams(location.search);
  return location.pathname.replace(/\/+$/, '') === ''
    && params.get('entry') === 'client'
    && params.get('guide') === '1';
};

export const ensureCanonicalDemoEntryUrl = (
  location: Pick<Location, 'pathname' | 'search' | 'hash'> = typeof window !== 'undefined' ? window.location : { pathname: '/', search: '', hash: '' },
) => {
  if (typeof window === 'undefined' || isCanonicalDemoEntryUrl(location)) return;
  window.history.replaceState(null, '', buildClientDemoResetUrl());
};
