
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: AppNavigator.js
 *
 * Purpose:
 * Configures native stack navigation,
 * bottom tab navigation and navigation themes.
 *
 * Contribution:
 * Individual application navigation,
 * screen registration and theme integration.
 */

import React from 'react';

import {
  StyleSheet,
} from 'react-native';

import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';

// Import all seven application screens.
import WelcomeScreen from '../screens/WelcomeScreen';

import DashboardScreen from '../screens/DashboardScreen';

import AnnouncementsScreen from '../screens/AnnouncementsScreen';

import AnnouncementDetailsScreen from '../screens/AnnouncementDetailsScreen';

import TaskPlannerScreen from '../screens/TaskPlannerScreen';

import AddEditTaskScreen from '../screens/AddEditTaskScreen';

import SettingsScreen from '../screens/SettingsScreen';

// Initialize the navigation systems.
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Define the icons for each navigation tab.
const TAB_ICONS = {
  Dashboard: {
    active: 'home',
    inactive: 'home-outline',
  },

  Announcements: {
    active: 'megaphone',
    inactive: 'megaphone-outline',
  },

  Tasks: {
    active: 'clipboard',
    inactive: 'clipboard-outline',
  },

  Settings: {
    active: 'settings',
    inactive: 'settings-outline',
  },
};

/**
 * MainTabs
 *
 * Provides the four primary application
 * sections through bottom tab navigation.
 */
const MainTabs = () => {
  const { colors, isDarkMode } = useTheme();

  const headerBackground = isDarkMode
    ? colors.surface
    : '#14532D';

  const headerText = isDarkMode
    ? colors.text
    : '#FFFFFF';

  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      backBehavior="history"
      screenOptions={({ route }) => ({
        // Configure the screen header.
        headerShown: true,

        headerStyle: {
          backgroundColor: headerBackground,
        },

        headerTintColor: headerText,

        headerTitleStyle: {
          fontWeight: '700',
          fontSize: 20,
        },

        headerShadowVisible: false,

        // Configure the bottom navigation bar.
        tabBarActiveTintColor: colors.primary,

        tabBarInactiveTintColor:
          colors.textSecondary,

        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: 6,
        },

        tabBarLabelStyle: styles.tabLabel,

        tabBarHideOnKeyboard: true,

        // Select the appropriate tab icon.
        tabBarIcon: ({
          focused,
          color,
          size,
        }) => {
          const icons = TAB_ICONS[route.name];

          const iconName = icons
            ? focused
              ? icons.active
              : icons.inactive
            : 'ellipse-outline';

          return (
            <Ionicons
              name={iconName}
              size={size}
              color={color}
            />
          );
        },
      })}
    >

      {/* Dashboard tab */}
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          tabBarLabel: 'Home',
          tabBarAccessibilityLabel:
            'Dashboard tab',
        }}
      />

      {/* College announcements tab */}
      <Tab.Screen
        name="Announcements"
        component={AnnouncementsScreen}
        options={{
          title: 'Announcements',
          tabBarLabel: 'Notices',
          tabBarAccessibilityLabel:
            'Announcements tab',
        }}
      />

      {/* Academic task planner tab */}
      <Tab.Screen
        name="Tasks"
        component={TaskPlannerScreen}
        options={{
          title: 'Task Planner',
          tabBarLabel: 'Tasks',
          tabBarAccessibilityLabel:
            'Task Planner tab',
        }}
      />

      {/* Application settings tab */}
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          tabBarLabel: 'Settings',
          tabBarAccessibilityLabel:
            'Settings tab',
        }}
      />

    </Tab.Navigator>
  );
};

/**
 * AppNavigator
 *
 * Configures the root navigation container,
 * shared navigation theme and stack screens.
 */
const AppNavigator = () => {
  const { colors, isDarkMode } = useTheme();

  // Select the appropriate React Navigation theme.
  const baseTheme = isDarkMode
    ? DarkTheme
    : DefaultTheme;

  // Synchronize navigation colours with Theme Context.
  const navigationTheme = {
    ...baseTheme,

    dark: Boolean(isDarkMode),

    colors: {
      ...baseTheme.colors,

      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.danger,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>

      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          headerStyle: {
            backgroundColor: isDarkMode
              ? colors.surface
              : '#14532D',
          },

          headerTintColor: isDarkMode
            ? colors.text
            : '#FFFFFF',

          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 19,
          },

          headerShadowVisible: false,

          contentStyle: {
            backgroundColor: colors.background,
          },

          animation: 'slide_from_right',
        }}
      >

        {/* Initial welcome screen */}
        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
          options={{
            headerShown: false,
            animation: 'fade',
          }}
        />

        {/* Main bottom tab navigation */}
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{
            headerShown: false,
            animation: 'fade',
          }}
        />

        {/* Individual announcement details */}
        <Stack.Screen
          name="AnnouncementDetails"
          component={AnnouncementDetailsScreen}
          options={{
            title: 'Announcement Details',
          }}
        />

        {/* Reusable task creation and editing form */}
        <Stack.Screen
          name="AddEditTask"
          component={AddEditTaskScreen}
          options={({ route }) => ({
            title: route.params?.task
              ? 'Edit Task'
              : 'Add Task',
          })}
        />

      </Stack.Navigator>

    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
});

export default AppNavigator;
