
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: PrimaryButton.js
 *
 * Purpose:
 * Provides a reusable, accessible button with
 * loading feedback and theme support.
 *
 * Contribution:
 * Individual user interface development.
 */

import React from 'react';

import {
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const PrimaryButton = ({
  title,
  onPress,
  icon,
  loading = false,
  loadingText = 'Please wait...',
  disabled = false,
  variant = 'primary',
  style,
}) => {
  const { colors } = useTheme();

  const isOutline = variant === 'outline';
  const isDisabled = disabled || loading;

  const textColor = isOutline
    ? colors.primary
    : colors.onPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{
        disabled: isDisabled,
        busy: loading,
      }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isOutline
            ? 'transparent'
            : colors.primary,
          borderColor: colors.primary,
          opacity: isDisabled
            ? 0.6
            : pressed
              ? 0.8
              : 1,
          transform: [
            {
              scale: pressed ? 0.98 : 1,
            },
          ],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={textColor}
        />
      ) : (
        icon && (
          <Ionicons
            name={icon}
            size={21}
            color={textColor}
          />
        )
      )}

      <Text
        style={[
          styles.buttonText,
          { color: textColor },
        ]}
      >
        {loading ? loadingText : title}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    flexShrink: 1,
  },
});

export default PrimaryButton;
