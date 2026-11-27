
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: EmptyState.js
 *
 * Purpose:
 * Displays informative empty states and error messages
 * with optional recovery actions.
 *
 * Contribution:
 * Individual user interface and feedback development.
 */

import React from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';
import PrimaryButton from './PrimaryButton';

const EmptyState = ({
  icon = 'folder-open-outline',
  title = 'Nothing to display',
  message = 'No information is currently available.',
  actionLabel,
  onAction,
}) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: colors.primaryLight,
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={38}
          color={colors.primary}
        />
      </View>

      <Text
        accessibilityRole="header"
        style={[
          styles.title,
          { color: colors.text },
        ]}
      >
        {title}
      </Text>

      <Text
        style={[
          styles.message,
          { color: colors.textSecondary },
        ]}
      >
        {message}
      </Text>

      {actionLabel && onAction && (
        <PrimaryButton
          title={actionLabel}
          onPress={onAction}
          style={styles.actionButton}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
  },

  iconContainer: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },

  message: {
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    maxWidth: 320,
  },

  actionButton: {
    marginTop: 22,
    width: '100%',
    maxWidth: 260,
  },
});

export default EmptyState;
