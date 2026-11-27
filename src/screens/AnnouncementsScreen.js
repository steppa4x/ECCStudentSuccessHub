
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: AnnouncementsScreen.js
 *
 * Purpose:
 * Displays college announcements with search,
 * loading, refresh, error and empty states.
 *
 * Contribution:
 * Individual announcement interface development
 * and integration with the announcement context.
 */

import React, {
  useState,
  useMemo,
} from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';

import {
  useAnnouncements,
} from '../context/AnnouncementContext';

import AnnouncementCard from
  '../components/AnnouncementCard';

import EmptyState from
  '../components/EmptyState';

const AnnouncementsScreen = ({ navigation }) => {
  const { colors } = useTheme();

  const {
    announcements,
    announcementsLoading,
    refreshing,
    announcementError,
    loadAnnouncements,
    refreshAnnouncements,
  } = useAnnouncements();

  const [searchQuery, setSearchQuery] =
    useState('');

  // Filter announcements by title, category,
  // or announcement content.
  const filteredAnnouncements = useMemo(() => {
    const query = searchQuery
      .trim()
      .toLowerCase();

    if (!query) {
      return announcements;
    }

    return announcements.filter(
      (announcement) => {
        const searchableText = [
          announcement.title,
          announcement.category,
          announcement.body,
        ]
          .join(' ')
          .toLowerCase();

        return searchableText.includes(query);
      }
    );
  }, [announcements, searchQuery]);

  // Open the selected announcement.
  const openAnnouncement = (announcement) => {
    navigation.navigate(
      'AnnouncementDetails',
      { announcement }
    );
  };

  // Display each announcement using
  // the reusable AnnouncementCard component.
  const renderAnnouncement = ({ item }) => (
    <AnnouncementCard
      announcement={item}
      onPress={openAnnouncement}
    />
  );

  // Display appropriate feedback when
  // announcements cannot be displayed.
  const renderEmptyState = () => {
    if (announcementsLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text
            accessibilityLiveRegion="polite"
            style={[
              styles.loadingText,
              { color: colors.textSecondary },
            ]}
          >
            Loading announcements...
          </Text>
        </View>
      );
    }

    if (announcementError) {
      return (
        <EmptyState
          icon="cloud-offline-outline"
          title="Unable to load announcements"
          message={announcementError}
          actionLabel="Try Again"
          onAction={() => loadAnnouncements()}
        />
      );
    }

    if (refreshing) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            color={colors.primary}
          />

          <Text
            style={[
              styles.loadingText,
              { color: colors.textSecondary },
            ]}
          >
            Refreshing announcements...
          </Text>
        </View>
      );
    }

    if (searchQuery.trim()) {
      return (
        <EmptyState
          icon="search-outline"
          title="No matching announcements"
          message="Try searching using a different keyword."
          actionLabel="Clear Search"
          onAction={() => setSearchQuery('')}
        />
      );
    }

    return (
      <EmptyState
        icon="megaphone-outline"
        title="No announcements available"
        message="There are currently no announcements. Refresh to check for updates."
        actionLabel="Refresh"
        onAction={refreshAnnouncements}
      />
    );
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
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
          Stay informed
        </Text>

        <Text
          style={[
            styles.description,
            { color: colors.textSecondary },
          ]}
        >
          Keep up with the latest college news
          and academic updates.
        </Text>

        {/* Announcement search field */}
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={22}
            color={colors.textSecondary}
          />

          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search announcements..."
            placeholderTextColor={
              colors.textSecondary
            }
            accessibilityLabel="Search announcements"
            autoCorrect={false}
            returnKeyType="search"
            style={[
              styles.searchInput,
              { color: colors.text },
            ]}
          />

          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              style={styles.iconButton}
            >
              <Ionicons
                name="close-circle-outline"
                size={23}
                color={colors.textSecondary}
              />
            </Pressable>
          )}
        </View>

        {/* Result count and refresh control */}
        <View style={styles.toolbar}>
          <Text
            accessibilityLiveRegion="polite"
            style={[
              styles.resultCount,
              { color: colors.textSecondary },
            ]}
          >
            {announcementsLoading
              ? 'Loading...'
              : `${filteredAnnouncements.length} ${
                  filteredAnnouncements.length === 1
                    ? 'announcement'
                    : 'announcements'
                }`}
          </Text>

          <Pressable
            onPress={refreshAnnouncements}
            disabled={
              refreshing || announcementsLoading
            }
            accessibilityRole="button"
            accessibilityLabel="Refresh announcements"
            accessibilityState={{
              disabled:
                refreshing || announcementsLoading,
              busy: refreshing,
            }}
            style={({ pressed }) => [
              styles.refreshButton,
              {
                opacity:
                  refreshing || announcementsLoading
                    ? 0.5
                    : pressed
                      ? 0.7
                      : 1,
              },
            ]}
          >
            {refreshing ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
              />
            ) : (
              <Ionicons
                name="refresh-outline"
                size={20}
                color={colors.primary}
              />
            )}

            <Text
              style={[
                styles.refreshText,
                { color: colors.primary },
              ]}
            >
              {refreshing
                ? 'Refreshing...'
                : 'Refresh'}
            </Text>
          </Pressable>
        </View>

        {/* Preserve existing results if a
            refresh request fails. */}
        {announcementError &&
          filteredAnnouncements.length > 0 && (
            <View
              style={[
                styles.errorBanner,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.danger,
                },
              ]}
            >
              <Ionicons
                name="alert-circle-outline"
                size={22}
                color={colors.danger}
              />

              <Text
                accessibilityLiveRegion="polite"
                style={[
                  styles.errorText,
                  { color: colors.danger },
                ]}
              >
                {announcementError}
              </Text>
            </View>
          )}

        {/* Scrollable list with pull-to-refresh */}
        <FlatList
          data={filteredAnnouncements}
          renderItem={renderAnnouncement}
          keyExtractor={(item) =>
            String(item.id)
          }
          ListEmptyComponent={renderEmptyState}
          refreshing={refreshing}
          onRefresh={refreshAnnouncements}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            styles.listContent
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flex: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingTop: 20,
  },

  heading: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },

  description: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 20,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    minHeight: 54,
    paddingHorizontal: 14,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    minHeight: 52,
    fontSize: 15,
    paddingVertical: 10,
  },

  iconButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
    marginBottom: 4,
  },

  resultCount: {
    fontSize: 13,
    flexShrink: 1,
  },

  refreshButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    gap: 6,
  },

  refreshText: {
    fontSize: 13,
    fontWeight: '700',
  },

  listContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },

  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    gap: 16,
  },

  loadingText: {
    fontSize: 14,
    textAlign: 'center',
  },

  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    gap: 10,
  },

  errorText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
});

export default AnnouncementsScreen;
