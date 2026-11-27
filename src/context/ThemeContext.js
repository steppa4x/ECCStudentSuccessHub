
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: ThemeContext.js
 *
 * Purpose:
 * Shares theme preferences across all application screens
 * and saves the selected theme using AsyncStorage.
 *
 * Contribution:
 * Individual application development and theme management.
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from 'react';

import { Alert } from 'react-native';

import {
  lightColors,
  darkColors,
} from '../constants/colors';

import {
  saveData,
  loadData,
  STORAGE_KEYS,
} from '../services/storageService';

// Create a shared theme context.
const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [themeLoading, setThemeLoading] = useState(true);
  const [themeSaving, setThemeSaving] = useState(false);

  const savingRef = useRef(false);

  // Retrieve the saved theme when the application starts.
  useEffect(() => {
    const initializeTheme = async () => {
      try {
        const savedTheme = await loadData(
          STORAGE_KEYS.THEME,
          false
        );

        setIsDarkMode(savedTheme === true);
      } catch (error) {
        Alert.alert(
          'Theme Error',
          'Unable to load your saved theme.'
        );
      } finally {
        setThemeLoading(false);
      }
    };

    initializeTheme();
  }, []);

  // Save the new theme before updating the application.
  const toggleTheme = async () => {
    if (themeLoading || savingRef.current) return;

    savingRef.current = true;
    setThemeSaving(true);

    const newTheme = !isDarkMode;

    try {
      await saveData(STORAGE_KEYS.THEME, newTheme);

      setIsDarkMode(newTheme);
    } catch (error) {
      Alert.alert(
        'Settings Error',
        'Unable to save your theme preference.'
      );
    } finally {
      savingRef.current = false;
      setThemeSaving(false);
    }
  };

  // Select the appropriate colour palette.
  const colors = isDarkMode ? darkColors : lightColors;

  return (
    <ThemeContext.Provider
      value={{
        isDarkMode,
        colors,
        toggleTheme,
        themeLoading,
        themeSaving,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook for accessing the shared theme.
export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useTheme must be used inside ThemeProvider.'
    );
  }

  return context;
};
