
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: App.js
 * Version: 1.0.0
 *
 * Purpose:
 * Main entry component for the application.
 * Initializes shared context providers,
 * safe area support and application navigation.
 *
 * Contribution:
 * Individual application architecture,
 * integration and global state management.
 */

import React from 'react';

import { StatusBar } from 'expo-status-bar';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';

// Import global context providers.
import {
  ThemeProvider,
  useTheme,
} from './src/context/ThemeContext';

import {
  TaskProvider,
} from './src/context/TaskContext';

import {
  AnnouncementProvider,
} from './src/context/AnnouncementContext';

// Import the main navigation system.
import AppNavigator from
  './src/navigation/AppNavigator';

/**
 * AppContent
 *
 * Accesses the shared theme and displays
 * the application navigation system.
 */
const AppContent = () => {
  const { colors, isDarkMode } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
        },
      ]}
    >

      {/* Synchronize the system status bar. */}
      <StatusBar
        style="light"
      />

      {/* Display all application screens. */}
      <AppNavigator />

    </View>
  );
};

/**
 * App
 *
 * Wraps the application in its required
 * providers so all screens can access
 * shared data and preferences.
 */
export default function App() {
  return (
    <SafeAreaProvider>

      <ThemeProvider>

        <TaskProvider>

          <AnnouncementProvider>

            <AppContent />

          </AnnouncementProvider>

        </TaskProvider>

      </ThemeProvider>

    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
