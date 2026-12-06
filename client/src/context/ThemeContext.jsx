import { createContext, useContext, useLayoutEffect, useState } from 'react';
import { ACCENTS, DEFAULT_ACCENT, accentHexById, applyAccent } from '../lib/theme.js';

const ThemeContext = createContext(null);

const readTheme = () => {
  const stored = localStorage.getItem('coe3_theme');
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'light';
};

const readAccent = () => {
  const stored = localStorage.getItem('coe3_accent');
  return ACCENTS.some((accent) => accent.id === stored) ? stored : DEFAULT_ACCENT;
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readTheme);
  const [accent, setAccent] = useState(readAccent);

  // Apply light / dark / system mode.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const isDark = theme === 'dark' || (theme === 'system' && media.matches);
      root.classList.toggle('dark', isDark);
      root.style.colorScheme = isDark ? 'dark' : 'light';
    };

    apply();
    localStorage.setItem('coe3_theme', theme);

    if (theme === 'system') {
      media.addEventListener('change', apply);
      return () => media.removeEventListener('change', apply);
    }
    return undefined;
  }, [theme]);

  // Apply accent color across the app.
  useLayoutEffect(() => {
    applyAccent(accentHexById(accent));
    localStorage.setItem('coe3_accent', accent);
  }, [accent]);

  const toggle = () => {
    setTheme((current) => {
      const isDark = current === 'dark' || (current === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      return isDark ? 'light' : 'dark';
    });
  };

  const value = {
    theme,
    setTheme,
    toggle,
    accent,
    setAccent,
    accentHex: accentHexById(accent),
    accents: ACCENTS,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}
