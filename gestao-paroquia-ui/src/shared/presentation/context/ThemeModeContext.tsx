import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import type { PaletteMode } from '@mui/material';
import CssBaseline from '@mui/material/CssBaseline';
import { createAppTheme } from '@/shared/presentation/theme/theme';

const STORAGE_KEY = 'paroquia-theme-mode';

export type ThemePreference = PaletteMode | 'system';

interface ThemeModeContextValue {
  mode: PaletteMode;
  preference: ThemePreference;
  toggleMode: () => void;
  setPreference: (next: ThemePreference) => void;
}

const ThemeModeContext = createContext<ThemeModeContextValue | undefined>(undefined);

const getSystemMode = (): PaletteMode =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const getInitialPreference = (): ThemePreference => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  } catch {
    return 'system';
  }
  return 'system';
};

/**
 * Provider único de tema claro/escuro/sistema: persiste a preferência do usuário,
 * acompanha alterações do sistema operacional quando em modo `system` e sincroniza
 * `color-scheme` e `data-theme` no elemento raiz para evitar FOUC.
 */
export const ThemeModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preference, setPreferenceState] = useState<ThemePreference>(getInitialPreference);
  const [systemMode, setSystemMode] = useState<PaletteMode>(getSystemMode);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemMode(event.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const mode: PaletteMode = preference === 'system' ? systemMode : preference;

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
  }, [mode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      return;
    }
  }, [preference]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
  }, []);

  const toggleMode = useCallback(() => {
    setPreferenceState((prev) => {
      const current = prev === 'system' ? getSystemMode() : prev;
      return current === 'dark' ? 'light' : 'dark';
    });
  }, []);

  const theme = useMemo(() => createAppTheme(mode), [mode]);
  const value = useMemo(
    () => ({ mode, preference, toggleMode, setPreference }),
    [mode, preference, toggleMode, setPreference],
  );

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
};

const noopContext: ThemeModeContextValue = {
  mode: 'light',
  preference: 'system',
  toggleMode: () => {},
  setPreference: () => {},
};

/** Fora de um ThemeModeProvider (ex.: componente montado isolado em teste), cai em light/no-op. */
export const useThemeMode = (): ThemeModeContextValue => useContext(ThemeModeContext) ?? noopContext;
