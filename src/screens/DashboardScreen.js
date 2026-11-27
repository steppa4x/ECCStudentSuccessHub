
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: DashboardScreen.js
 *
 * Purpose:
 * Displays a personalized greeting, academic task
 * summary and the latest college announcements.
 *
 * Contribution:
 * Individual dashboard design and data integration.
 */

import React, {
  useState,
  useCallback,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  useFocusEffect,
} from '@react-navigation/native';

import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';

import {
  useAnnouncements,
} from '../context/AnnouncementContext';

import {
  loadData,
  STORAGE_KEYS,
} from '../services/storageService';

import TaskCard from '../components/TaskCard';

import AnnouncementCard from
  '../components/AnnouncementCard';

import EmptyState from '../components/EmptyState';

const DashboardScreen = ({ navigation }) => {
  const { colors } = useTheme();

  const {
    incompleteTaskCount,
    upcomingTasks,
    tasksLoading,
    taskError,
    loadTasks,
  } = useTasks();

  const {
    recentAnnouncements,
    announcementsLoading,
    announcementError,
    loadAnnouncements,
  } = useAnnouncements();

  const [studentName, setStudentName] =
    useState('Student');

  const [nameError, setNameError] =
    useState(false);

  // Retrieve the student name whenever the
  // Dashboard becomes the active screen.
  useFocusEffect(
    useCallback(() => {
      let active = true;

      const retrieveName = async () => {
        try {
          const name = await loadData(
            STORAGE_KEYS.STUDENT_NAME,
            'Student'
          );

          if (active) {
            setStudentName(
              typeof name === 'string' &&
              name.trim()
                ? name
                : 'Student'
            );

            setNameError(false);
          }
        } catch (error) {
          if (active) {
            setNameError(true);
          }
        }
      };

      retrieveName();

      return () => {
        active = false;
      };
    }, [])
  );

  // Generate a greeting based on the local time.
  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) {
      return 'Good morning';
    }

    if (hour < 18) {
      return 'Good afternoon';
    }

    return 'Good evening';
  };

  // Open the full announcement details screen.
  const openAnnouncement = (announcement) => {
    navigation.navigate(
      'AnnouncementDetails',
      { announcement }
    );
  };

  // Reusable heading with an optional navigation link.
  const renderSectionHeading = (
    title,
    onPress
  ) => (
    <View style={styles.sectionHeading}>
      <Text
        accessibilityRole="header"
        style={[
          styles.sectionTitle,
          { color: colors.text },
        ]}
      >
        {title}
      </Text>

      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`View all ${title}`}
        style={styles.viewAllButton}
      >
        <Text
          style={[
            styles.viewAllText,
            { color: colors.primary },
          ]}
        >
          View all
        </Text>

        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.primary}
        />
      </Pressable>
    </View>
  );

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Personalized greeting section */}
      <View style={styles.hero}>
        <View style={styles.heroContent}>
          <Text style={styles.heroLabel}>
            ECC STUDENT SUCCESS HUB
          </Text>

          <Text
            accessibilityRole="header"
            style={styles.greeting}
          >
            {getGreeting()}, {studentName}!
          </Text>

          <Text style={styles.heroDescription}>
            Stay focused and make today count.
          </Text>

          {nameError && (
            <Text style={styles.heroDescription}>
              Your saved name is unavailable.
            </Text>
          )}
        </View>

        <View style={styles.profileIcon}>
          <Ionicons
            name="person-outline"
            size={26}
            color="#FFFFFF"
          />
        </View>
      </View>

      <View style={styles.content}>
        {/* Academic task summary */}
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.summaryContent}>
            <Text
              style={[
                styles.summaryLabel,
                { color: colors.textSecondary },
              ]}
            >
              Incomplete tasks
            </Text>

            {tasksLoading ? (
              <ActivityIndicator
                color={colors.primary}
                style={styles.summaryLoader}
              />
            ) : (
              <Text
                style={[
                  styles.taskCount,
                  { color: colors.primary },
                ]}
              >
                {taskError
                  ? '—'
                  : incompleteTaskCount}
              </Text>
            )}

            <Text
              style={[
                styles.summaryDescription,
                { color: colors.textSecondary },
              ]}
            >
              {taskError
                ? 'Task information unavailable.'
                : 'Keep working towards your goals.'}
            </Text>
          </View>

          <View
            style={[
              styles.summaryIcon,
              {
                backgroundColor:
                  colors.primaryLight,
              },
            ]}
          >
            <Ionicons
              name="clipboard-outline"
              size={32}
              color={colors.primary}
            />
          </View>
        </View>

        {/* Quick navigation actions */}
        <View style={styles.quickActions}>
          <Pressable
            onPress={() =>
              navigation.navigate('AddEditTask')
            }
            accessibilityRole="button"
            accessibilityLabel="Add a new academic task"
            style={({ pressed }) => [
              styles.quickAction,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Ionicons
              name="add-circle-outline"
              size={28}
              color={colors.onPrimary}
            />

            <Text
              style={[
                styles.quickActionText,
                { color: colors.onPrimary },
              ]}
            >
              Add Task
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              navigation.navigate('Announcements')
            }
            accessibilityRole="button"
            accessibilityLabel="View announcements"
            style={({ pressed }) => [
              styles.quickAction,
              {
                backgroundColor:
                  colors.primaryLight,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Ionicons
              name="megaphone-outline"
              size={28}
              color={colors.primary}
            />

            <Text
              style={[
                styles.quickActionText,
                { color: colors.primary },
              ]}
            >
              Announcements
            </Text>
          </Pressable>
        </View>

        {/* Next three incomplete academic tasks */}
        {renderSectionHeading(
          'Upcoming tasks',
          () => navigation.navigate('Tasks')
        )}

        {tasksLoading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={styles.loader}
          />
        ) : taskError ? (
          <EmptyState
            icon="alert-circle-outline"
            title="Unable to load tasks"
            message={taskError}
            actionLabel="Try Again"
            onAction={loadTasks}
          />
        ) : upcomingTasks.length === 0 ? (
          <EmptyState
            icon="clipboard-outline"
            title="No upcoming tasks"
            message="Add an academic task to begin organizing your responsibilities."
            actionLabel="Add Task"
            onAction={() =>
              navigation.navigate('AddEditTask')
            }
          />
        ) : (
          upcomingTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
            />
          ))
        )}

        {/* Three most recent announcements */}
        {renderSectionHeading(
          'Recent announcements',
          () =>
            navigation.navigate('Announcements')
        )}

        {announcementsLoading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={styles.loader}
          />
        ) : announcementError ? (
          <EmptyState
            icon="cloud-offline-outline"
            title="Announcements unavailable"
            message={announcementError}
            actionLabel="Try Again"
            onAction={() => loadAnnouncements()}
          />
        ) : recentAnnouncements.length === 0 ? (
          <EmptyState
            icon="megaphone-outline"
            title="No announcements"
            message="There are no announcements to display."
            actionLabel="Refresh"
            onAction={() => loadAnnouncements()}
          />
        ) : (
          recentAnnouncements.map(
            (announcement) => (
              <AnnouncementCard
                key={announcement.id}
                announcement={announcement}
                onPress={openAnnouncement}
                compact
              />
            )
          )
        )}

        <Text
          style={[
            styles.footer,
            { color: colors.textSecondary },
          ]}
        >
          Organize. Achieve. Succeed.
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
    paddingBottom: 24,
  },

  hero: {
    backgroundColor: '#14532D',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 28,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    gap: 14,
  },

  heroContent: {
    flex: 1,
  },

  heroLabel: {
    color: '#D1FAE5',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 12,
  },

  greeting: {
    color: '#FFFFFF',
    fontSize: 26,
    lineHeight: 33,
    fontWeight: '800',
  },

  heroDescription: {
    color: '#D1FAE5',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },

  profileIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF25',
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    padding: 18,
  },

  summaryCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  summaryContent: {
    flex: 1,
  },

  summaryLabel: {
    fontSize: 14,
    fontWeight: '500',
  },

  taskCount: {
    fontSize: 44,
    fontWeight: '800',
    marginVertical: 4,
  },

  summaryDescription: {
    fontSize: 13,
    lineHeight: 19,
  },

  summaryIcon: {
    width: 62,
    height: 62,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  summaryLoader: {
    alignSelf: 'flex-start',
    marginVertical: 16,
  },

  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    marginBottom: 10,
  },

  quickAction: {
    flex: 1,
    minHeight: 96,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  quickActionText: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 18,
    marginBottom: 8,
  },

  sectionTitle: {
    flex: 1,
    fontSize: 19,
    fontWeight: '800',
  },

  viewAllButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 4,
  },

  viewAllText: {
    fontSize: 13,
    fontWeight: '700',
  },

  loader: {
    marginVertical: 30,
  },

  footer: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 22,
  },
});

export default DashboardScreen;
