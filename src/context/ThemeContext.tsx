import React, { createContext, useContext, useEffect, useState } from 'react';
import { demoStore } from '../services/demoStore';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('alumniconnect_theme') as Theme | null;
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem('alumniconnect_theme');
    if (saved === 'light') return false;
    return true;
  });

  useEffect(() => {
    const root = document.documentElement;
    const activeIsDark = theme !== 'light';
    setIsDark(activeIsDark);

    if (activeIsDark) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    const normalized = newTheme === 'system' ? 'dark' : newTheme;
    setThemeState(normalized);
    localStorage.setItem('alumniconnect_theme', normalized);
    const uid = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('alumniconnect_active_user') : null;
    if (uid) {
      demoStore.saveUserPreferences(uid, { theme: normalized });
    }
  };

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
