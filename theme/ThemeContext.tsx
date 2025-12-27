import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';
import { ColorScheme } from './colors';
import { lightColors, darkColors } from './colors';

interface ThemeContextType {
  colorScheme: ColorScheme;
  colors: typeof lightColors;
  toggleTheme: () => void;
  setColorScheme: (scheme: ColorScheme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const systemScheme = useRNColorScheme();
  const [colorScheme, setColorScheme] = useState<ColorScheme>(
    (systemScheme as ColorScheme) || 'light'
  );

  useEffect(() => {
    if (systemScheme) {
      setColorScheme(systemScheme as ColorScheme);
    }
  }, [systemScheme]);

  const toggleTheme = () => {
    setColorScheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const colors = colorScheme === 'dark' ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ colorScheme, colors, toggleTheme, setColorScheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

