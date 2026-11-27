
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: AnnouncementDetailsScreen.js
 *
 * Purpose:
 * Displays the full content of a selected
 * college announcement.
 *
 * Contribution:
 * Individual announcement details interface
 * and navigation development.
 */

import React from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';

import PrimaryButton from
  '../components/PrimaryButton';

import EmptyState from
  '../components/EmptyState';

const AnnouncementDetailsScreen = ({
  route,
  navigation,
}) => {
  const { colors } = useTheme();

  // Retrieve the selected announcement
  // from the navigation parameters.
  const announcement =
    route.params?.announcement;

  // Return to the previous screen.
  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs', {
        screen: 'Announcements',
      });
    }
  };

  // Format the publication date.
  const formatDate = (dateString) => {
    if (!dateString) {
      return 'Date unavailable';
    }

    const date = new Date(
      `${dateString}T00:00:00`
    );

    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable';
    }

    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  // Handle missing or invalid announcement data.
  if (
    !announcement ||
    typeof announcement.title !== 'string' ||
    typeof announcement.body !== 'string'
  ) {
    return (
      <View
        style={[
          styles.emptyContainer,
          {
            backgroundColor:
              colors.background,
          },
        ]}
      >
        <EmptyState
          icon="alert-circle-outline"
          title="Announcement unavailable"
          message="The selected announcement could not be displayed."
          actionLabel="Go Back"
          onAction={handleGoBack}
        />
      </View>
    );
  }

  // Assign an appropriate category icon.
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

  return (
    <ScrollView
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
        },
      ]}
      contentContainerStyle={
        styles.scrollContent
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>

        {/* Announcement branding */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons
              name={categoryIcon}
              size={48}
              color="#D4AF37"
            />
          </View>

          <Text style={styles.heroTitle}>
            ECC STUDENT SUCCESS HUB
          </Text>

          <Text style={styles.heroSubtitle}>
            College Announcements
          </Text>
        </View>

        {/* Announcement category */}
        <View
          style={[
            styles.categoryBadge,
            {
              backgroundColor:
                colors.primaryLight,
            },
          ]}
        >
          <Ionicons
            name={categoryIcon}
            size={17}
            color={colors.primary}
          />

          <Text
            style={[
              styles.categoryText,
              { color: colors.primary },
            ]}
          >
            {announcement.category ||
              'General Announcement'}
          </Text>
        </View>

        {/* Announcement title */}
        <Text
          accessibilityRole="header"
          style={[
            styles.title,
            { color: colors.text },
          ]}
        >
          {announcement.title}
        </Text>

        {/* Publication date */}
        <View style={styles.dateRow}>
          <Ionicons
            name="calendar-outline"
            size={20}
            color={colors.textSecondary}
          />

          <Text
            style={[
              styles.dateText,
              { color: colors.textSecondary },
            ]}
          >
            {formatDate(announcement.date)}
          </Text>
        </View>

        <View
          style={[
            styles.divider,
            {
              backgroundColor: colors.border,
            },
          ]}
        />

        {/* Complete announcement content */}
        <Text
          accessibilityRole="header"
          style={[
            styles.sectionHeading,
            { color: colors.text },
          ]}
        >
          Announcement
        </Text>

        <Text
          selectable
          style={[
            styles.body,
            { color: colors.text },
          ]}
        >
          {announcement.body}
        </Text>

        {/* Identify sample announcements clearly. */}
        {announcement.isSample && (
          <View
            style={[
              styles.notice,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.noticeHeading}>
              <Ionicons
                name="information-circle-outline"
                size={23}
                color={colors.primary}
              />

              <Text
                style={[
                  styles.noticeTitle,
                  { color: colors.primary },
                ]}
              >
                Demonstration content
              </Text>
            </View>

            <Text
              style={[
                styles.noticeText,
                { color: colors.textSecondary },
              ]}
            >
              This announcement is provided for
              demonstration purposes and is not
              an official college notice.
              Please contact the relevant college
              department for verified information.
            </Text>
          </View>
        )}

        {/* Return to the previous screen */}
        <PrimaryButton
          title="Go Back"
          icon="arrow-back"
          onPress={handleGoBack}
          style={styles.backButton}
        />

        <Text
          style={[
            styles.footer,
            { color: colors.textSecondary },
          ]}
        >
          Excelsior Community College
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
  },

  scrollContent: {
    paddingBottom: 28,
  },

  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    padding: 18,
  },

  hero: {
    backgroundColor: '#14532D',
    borderRadius: 22,
    paddingVertical: 30,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },

  heroIcon: {
    width: 82,
    height: 82,
    borderRadius: 22,
    backgroundColor: '#FFFFFF15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  heroTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    textAlign: 'center',
  },

  heroSubtitle: {
    color: '#D1FAE5',
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
  },

  categoryBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 9,
    gap: 7,
    marginBottom: 14,
  },

  categoryText: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '700',
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 36,
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },

  dateText: {
    fontSize: 14,
    flexShrink: 1,
  },

  divider: {
    height: 1,
    marginVertical: 24,
  },

  sectionHeading: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 12,
  },

  body: {
    fontSize: 16,
    lineHeight: 27,
  },

  notice: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginTop: 28,
  },

  noticeHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },

  noticeTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },

  noticeText: {
    fontSize: 13,
    lineHeight: 21,
  },

  backButton: {
    marginTop: 26,
  },

  footer: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 22,
  },
});

export default AnnouncementDetailsScreen;
