import { useEffect, useState } from 'react';
import { resolveShellModeFromUrl, type DingTalkShellMode } from '../utils/entryUrl';

export function useDingTalkShellMode() {
  const [shellMode, setShellMode] = useState<DingTalkShellMode>(() => resolveShellModeFromUrl());

  useEffect(() => {
    const syncShellMode = () => setShellMode(resolveShellModeFromUrl());
    syncShellMode();
    window.addEventListener('resize', syncShellMode);
    window.addEventListener('popstate', syncShellMode);
    return () => {
      window.removeEventListener('resize', syncShellMode);
      window.removeEventListener('popstate', syncShellMode);
    };
  }, []);

  return shellMode;
}
