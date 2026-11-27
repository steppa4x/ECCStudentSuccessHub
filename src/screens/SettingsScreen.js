
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: SettingsScreen.js
 *
 * Purpose:
 * Allows students to manage application appearance,
 * notification permissions and view application
 * information.
 *
 * Contribution:
 * Individual settings interface development,
 * theme integration and notification permissions.
 */

import React, {
  useState,
  useEffect,
  useCallback,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  Switch,
  Pressable,
  ActivityIndicator,
  Alert,
  Linking,
  AppState,
  Platform,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import * as Notifications from
  'expo-notifications';

import { useTheme } from
  '../context/ThemeContext';

import PrimaryButton from
  '../components/PrimaryButton';

const SettingsScreen = () => {
  const {
    colors,
    isDarkMode,
    toggleTheme,
    themeLoading,
    themeSaving,
  } = useTheme();

  const [permission, setPermission] =
    useState(null);

  const [permissionLoading, setPermissionLoading] =
    useState(true);

  const [requestingPermission, setRequestingPermission] =
    useState(false);

  const [permissionError, setPermissionError] =
    useState('');

  // Retrieve the current notification permission.
  const checkNotificationPermission =
    useCallback(async () => {
      setPermissionLoading(true);
      setPermissionError('');

      try {
        if (Platform.OS === 'web') {
          setPermission(null);
          setPermissionError(
            'Notification controls are available on mobile devices.'
          );
          return;
        }

        const result =
          await Notifications.getPermissionsAsync();

        setPermission(result);
      } catch (error) {
        setPermissionError(
          'Unable to retrieve notification permissions.'
        );
      } finally {
        setPermissionLoading(false);
      }
    }, []);

  // Check permissions when the screen loads.
  // Recheck when returning from device settings.
  useEffect(() => {
    checkNotificationPermission();

    const subscription =
      AppState.addEventListener(
        'change',
        (nextState) => {
          if (nextState === 'active') {
            checkNotificationPermission();
          }
        }
      );

    return () => subscription.remove();
  }, [checkNotificationPermission]);

  // Open the operating system's app settings.
  const openDeviceSettings = async () => {
    try {
      await Linking.openSettings();
    } catch (error) {
      Alert.alert(
        'Unable to Open Settings',
        'Please open your device settings manually.'
      );
    }
  };

  // Request permission to display notifications.
  const handleNotificationPermission =
    async () => {
      if (
        requestingPermission ||
        permissionLoading
      ) {
        return;
      }

      if (Platform.OS === 'web') {
        Alert.alert(
          'Not Available',
          'Please use the Android or iOS application.'
        );
        return;
      }

      if (
        permission?.granted ||
        permission?.canAskAgain === false
      ) {
        await openDeviceSettings();
        return;
      }

      setRequestingPermission(true);
      setPermissionError('');

      try {
        // Android requires a notification channel.
        if (Platform.OS === 'android') {
          await Notifications.setNotificationChannelAsync(
            'academic-updates',
            {
              name: 'Academic Updates',
              importance:
                Notifications.AndroidImportance.DEFAULT,
            }
          );
        }

        const result =
          await Notifications.requestPermissionsAsync();

        setPermission(result);

        if (result.granted) {
          Alert.alert(
            'Permission Granted',
            'Notification permission has been enabled.'
          );
        } else {
          Alert.alert(
            'Permission Not Granted',
            'You can manage notification permissions from your device settings.'
          );
        }
      } catch (error) {
        setPermissionError(
          'Unable to request notification permission.'
        );

        Alert.alert(
          'Permission Error',
          'Please try again or check your device settings.'
        );
      } finally {
        setRequestingPermission(false);
      }
    };

  // Update the shared application theme.
  const handleThemeChange = async () => {
    if (themeLoading || themeSaving) {
      return;
    }

    try {
      const result = await toggleTheme();

      if (result === false) {
        throw new Error('Theme update failed');
      }
    } catch (error) {
      Alert.alert(
        'Theme Update Failed',
        'Unable to save your appearance preference. Please try again.'
      );
    }
  };

  // Generate a readable permission status.
  const getPermissionStatus = () => {
    if (permissionLoading) {
      return 'Checking permission...';
    }

    if (permissionError) {
      return 'Permission status unavailable';
    }

    if (permission?.granted) {
      return 'Permission granted';
    }

    if (permission?.status === 'denied') {
      return 'Permission denied';
    }

    return 'Permission not requested';
  };

  // Determine the notification button label.
  const getPermissionButtonTitle = () => {
    if (
      permission?.granted ||
      permission?.canAskAgain === false
    ) {
      return 'Open Device Settings';
    }

    return 'Enable Notifications';
  };

  // Reusable section heading.
  const renderSectionHeading = (title) => (
    <Text
      accessibilityRole="header"
      style={[
        styles.sectionHeading,
        { color: colors.textSecondary },
      ]}
    >
      {title}
    </Text>
  );

  // Reusable settings icon.
  const renderIcon = (name) => (
    <View
      style={[
        styles.iconContainer,
        {
          backgroundColor: colors.primaryLight,
        },
      ]}
    >
      <Ionicons
        name={name}
        size={25}
        color={colors.primary}
      />
    </View>
  );

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
      contentContainerStyle={
        styles.scrollContent
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>

        {/* Screen introduction */}
        <Text
          accessibilityRole="header"
          style={[
            styles.heading,
            { color: colors.primary },
          ]}
        >
          Make it yours
        </Text>

        <Text
          style={[
            styles.description,
            { color: colors.textSecondary },
          ]}
        >
          Manage your application preferences
          and personalize your experience.
        </Text>

        {/* Appearance settings */}
        {renderSectionHeading('Appearance')}

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.settingRow}>
            {renderIcon(
              isDarkMode
                ? 'moon-outline'
                : 'sunny-outline'
            )}

            <View style={styles.settingContent}>
              <Text
                style={[
                  styles.settingTitle,
                  { color: colors.text },
                ]}
              >
                Dark Mode
              </Text>

              <Text
                style={[
                  styles.settingDescription,
                  { color: colors.textSecondary },
                ]}
              >
                {isDarkMode
                  ? 'Dark appearance enabled'
                  : 'Light appearance enabled'}
              </Text>
            </View>

            <Switch
              value={Boolean(isDarkMode)}
              onValueChange={handleThemeChange}
              disabled={
                themeLoading || themeSaving
              }
              accessibilityLabel="Dark mode"
              accessibilityHint="Changes the application appearance"
              trackColor={{
                false: colors.border,
                true: '#15803D',
              }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={
                colors.border
              }
            />
          </View>

          {(themeLoading || themeSaving) && (
            <View style={styles.feedbackRow}>
              <ActivityIndicator
                size="small"
                color={colors.primary}
              />

              <Text
                accessibilityLiveRegion="polite"
                style={[
                  styles.feedbackText,
                  { color: colors.textSecondary },
                ]}
              >
                {themeLoading
                  ? 'Loading appearance preference...'
                  : 'Saving appearance preference...'}
              </Text>
            </View>
          )}

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.border },
            ]}
          />

          <Text
            style={[
              styles.helperText,
              { color: colors.textSecondary },
            ]}
          >
            Your appearance preference is saved
            automatically on this device.
          </Text>
        </View>

        {/* Notification settings */}
        {renderSectionHeading('Notifications')}

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.settingRow}>
            {renderIcon('notifications-outline')}

            <View style={styles.settingContent}>
              <Text
                style={[
                  styles.settingTitle,
                  { color: colors.text },
                ]}
              >
                Notification Permission
              </Text>

              <Text
                style={[
                  styles.settingDescription,
                  { color: colors.textSecondary },
                ]}
              >
                Manage device permissions.
              </Text>
            </View>
          </View>

          {/* Current permission status */}
          <View
            style={[
              styles.permissionStatus,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
          >
            {permissionLoading ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
              />
            ) : (
              <Ionicons
                name={
                  permission?.granted
                    ? 'checkmark-circle-outline'
                    : 'information-circle-outline'
                }
                size={22}
                color={
                  permission?.granted
                    ? colors.success
                    : colors.textSecondary
                }
              />
            )}

            <Text
              accessibilityLiveRegion="polite"
              style={[
                styles.permissionText,
                {
                  color: permission?.granted
                    ? colors.success
                    : colors.text,
                },
              ]}
            >
              {getPermissionStatus()}
            </Text>
          </View>

          {permissionError ? (
            <Text
              accessibilityLiveRegion="polite"
              style={[
                styles.errorText,
                { color: colors.danger },
              ]}
            >
              {permissionError}
            </Text>
          ) : null}

          <PrimaryButton
            title={getPermissionButtonTitle()}
            icon={
              permission?.granted ||
              permission?.canAskAgain === false
                ? 'settings-outline'
                : 'notifications-outline'
            }
            onPress={handleNotificationPermission}
            loading={requestingPermission}
            loadingText="Requesting permission..."
            disabled={
              permissionLoading ||
              requestingPermission ||
              Platform.OS === 'web'
            }
          />

          <Pressable
            onPress={checkNotificationPermission}
            disabled={
              permissionLoading ||
              requestingPermission
            }
            accessibilityRole="button"
            accessibilityLabel="Refresh notification permission status"
            style={({ pressed }) => [
              styles.refreshButton,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Ionicons
              name="refresh-outline"
              size={19}
              color={colors.primary}
            />

            <Text
              style={[
                styles.refreshText,
                { color: colors.primary },
              ]}
            >
              Refresh Status
            </Text>
          </Pressable>

          <Text
            style={[
              styles.helperText,
              { color: colors.textSecondary },
            ]}
          >
            Notification permissions are managed
            by your device. Granting permission
            does not automatically schedule
            academic reminders.
          </Text>
        </View>

        {/* Application information */}
        {renderSectionHeading('About')}

        <View
          style={[
            styles.card,
            styles.aboutCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.appIcon}>
            <Ionicons
              name="school-outline"
              size={46}
              color="#D4AF37"
            />
          </View>

          <Text
            accessibilityRole="header"
            style={[
              styles.appName,
              { color: colors.primary },
            ]}
          >
            ECC Student Success Hub
          </Text>

          <Text
            style={[
              styles.version,
              { color: colors.textSecondary },
            ]}
          >
            Version 1.0.0
          </Text>

          <Text
            style={[
              styles.aboutDescription,
              { color: colors.textSecondary },
            ]}
          >
            A mobile application designed to help
            Excelsior Community College students
            stay informed, organize academic tasks
            and manage application preferences.
          </Text>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.border },
            ]}
          />

          <Text
            style={[
              styles.developerLabel,
              { color: colors.textSecondary },
            ]}
          >
            Developed by
          </Text>

          <Text
            style={[
              styles.developerName,
              { color: colors.text },
            ]}
          >
            Joshua McAnuff
          </Text>

          <Text
            style={[
              styles.institution,
              { color: colors.textSecondary },
            ]}
          >
            Excelsior Community College
          </Text>

          <Text
            style={[
              styles.projectType,
              { color: colors.textSecondary },
            ]}
          >
            Mobile Application Development
          </Text>

          <Text
            style={[
              styles.projectType,
              { color: colors.textSecondary },
            ]}
          >
            Individual Development Project
          </Text>
        </View>

        {/* Privacy information */}
        {renderSectionHeading('Data and Privacy')}

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.settingRow}>
            {renderIcon('shield-checkmark-outline')}

            <View style={styles.settingContent}>
              <Text
                style={[
                  styles.settingTitle,
                  { color: colors.text },
                ]}
              >
                Local Data Storage
              </Text>

              <Text
                style={[
                  styles.settingDescription,
                  { color: colors.textSecondary },
                ]}
              >
                Academic tasks and appearance
                preferences are stored locally
                on your device.
              </Text>
            </View>
          </View>
        </View>

        <Text
          style={[
            styles.footer,
            { color: colors.textSecondary },
          ]}
        >
          ECC Student Success Hub
          {'\n'}
          Academic Development Project
        </Text>

      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },

  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    padding: 18,
  },

  heading: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },

  description: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 8,
  },

  sectionHeading: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    marginTop: 24,
    marginBottom: 12,
  },

  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
  },

  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  settingContent: {
    flex: 1,
  },

  settingTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 5,
  },

  settingDescription: {
    fontSize: 13,
    lineHeight: 20,
  },

  divider: {
    height: 1,
    width: '100%',
    marginVertical: 18,
  },

  helperText: {
    fontSize: 12,
    lineHeight: 20,
  },

  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },

  feedbackText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },

  permissionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 9,
    marginVertical: 18,
  },

  permissionText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },

  errorText: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 14,
  },

  refreshButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginVertical: 6,
  },

  refreshText: {
    fontSize: 13,
    fontWeight: '700',
  },

  aboutCard: {
    alignItems: 'center',
    paddingVertical: 25,
  },

  appIcon: {
    width: 86,
    height: 86,
    borderRadius: 23,
    backgroundColor: '#14532D',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  appName: {
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },

  version: {
    fontSize: 13,
    marginTop: 7,
  },

  aboutDescription: {
    fontSize: 14,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 16,
  },

  developerLabel: {
    fontSize: 12,
    marginBottom: 7,
  },

  developerName: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },

  institution: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
  },

  projectType: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
  },

  footer: {
    fontSize: 12,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 28,
  },
});

export default SettingsScreen;
