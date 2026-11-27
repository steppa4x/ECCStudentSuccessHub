
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: AnnouncementCard.js
 *
 * Purpose:
 * Displays a reusable college announcement card
 * with category, date and content preview.
 *
 * Contribution:
 * Individual announcement interface development.
 */

import React from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const AnnouncementCard = ({
  announcement,
  onPress,
  compact = false,
}) => {
  const { colors } = useTheme();

  // Assign an icon to each announcement category.
  const categoryIcons = {
    'Academic Affairs': 'school-outline',
    Library: 'book-outline',
    'Student Services': 'people-outline',
    Registry: 'document-text-outline',
    'Information Technology': 'desktop-outline',
    'Campus Life': 'business-outline',
    'Academic Support': 'bulb-outline',
  };

  const categoryIcon =
    categoryIcons[announcement.category] ||
    'megaphone-outline';

  // Convert the publication date into readable text.
  const formatDate = (dateString) => {
    if (!dateString) return 'Date unavailable';

    const date = new Date(
      `${dateString}T00:00:00`
    );

    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable';
    }

    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <Pressable
      onPress={() => onPress?.(announcement)}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={
        `Read ${announcement.title}`
      }
      accessibilityHint="Opens announcement details"
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor:
                colors.primaryLight,
            },
          ]}
        >
          <Ionicons
            name={categoryIcon}
            size={23}
            color={colors.primary}
          />
        </View>

        <View style={styles.metadata}>
          <Text
            style={[
              styles.category,
              { color: colors.primary },
            ]}
          >
            {announcement.category}
          </Text>

          <Text
            style={[
              styles.date,
              { color: colors.textSecondary },
            ]}
          >
            {formatDate(announcement.date)}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={20}
          color={colors.textSecondary}
        />
      </View>

      <Text
        style={[
          styles.title,
          { color: colors.text },
        ]}
      >
        {announcement.title}
      </Text>

      {!compact && (
        <Text
          numberOfLines={3}
          style={[
            styles.description,
            { color: colors.textSecondary },
          ]}
        >
          {announcement.body}
        </Text>
      )}

      <View
        style={[
          styles.footer,
          { borderTopColor: colors.border },
        ]}
      >
        <View style={styles.sampleContainer}>
          {announcement.isSample && (
            <Text
              style={[
                styles.sampleText,
                {
                  color: colors.textSecondary,
                },
              ]}
            >
              Sample announcement
            </Text>
          )}
        </View>

        <View style={styles.readMore}>
          <Text
            style={[
              styles.readMoreText,
              { color: colors.primary },
            ]}
          >
            Read more
          </Text>

          <Ionicons
            name="arrow-forward"
            size={16}
            color={colors.primary}
          />
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  metadata: {
    flex: 1,
  },

  category: {
    fontSize: 12,
    fontWeight: '700',
  },

  date: {
    fontSize: 12,
    marginTop: 4,
  },

  title: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 24,
    marginTop: 14,
  },

  description: {
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
  },

  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 12,
  },

  sampleContainer: {
    flexShrink: 1,
  },

  sampleText: {
    fontSize: 11,
  },

  readMore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  readMoreText: {
    fontSize: 13,
    fontWeight: '700',
  },
});

export default AnnouncementCard;
