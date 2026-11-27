
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: TaskPlannerScreen.js
 *
 * Purpose:
 * Allows students to view, filter, complete,
 * edit and delete academic tasks.
 *
 * Contribution:
 * Individual task management interface,
 * interaction and context integration.
 */

import React, {
  useState,
  useMemo,
} from 'react';

import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';

import TaskCard from '../components/TaskCard';
import PrimaryButton from '../components/PrimaryButton';
import EmptyState from '../components/EmptyState';

const FILTERS = [
  'All',
  'Active',
  'Completed',
];

const TaskPlannerScreen = ({ navigation }) => {
  const { colors } = useTheme();

  const {
    tasks,
    tasksLoading,
    taskError,
    loadTasks,
    toggleTaskCompletion,
    deleteTask,
  } = useTasks();

  const [selectedFilter, setSelectedFilter] =
    useState('All');

  const [processing, setProcessing] =
    useState(false);

  // Calculate academic task statistics.
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const activeTasks =
    totalTasks - completedTasks;

  // Filter tasks and arrange them by due date.
  const filteredTasks = useMemo(() => {
    let results = [...tasks];

    if (selectedFilter === 'Active') {
      results = results.filter(
        (task) => !task.completed
      );
    }

    if (selectedFilter === 'Completed') {
      results = results.filter(
        (task) => task.completed
      );
    }

    return results.sort((a, b) => {
      if (a.completed !== b.completed) {
        return Number(a.completed) -
          Number(b.completed);
      }

      return String(a.dueDate).localeCompare(
        String(b.dueDate)
      );
    });
  }, [tasks, selectedFilter]);

  // Open the task creation screen.
  const handleAddTask = () => {
    navigation.navigate('AddEditTask');
  };

  // Open the task editing screen.
  const handleEditTask = (task) => {
    navigation.navigate('AddEditTask', {
      task,
    });
  };

  // Update the completion status of a task.
  const handleToggleTask = async (taskId) => {
    if (processing) return;

    const task = tasks.find(
      (item) => item.id === taskId
    );

    if (!task) return;

    setProcessing(true);

    try {
      const result =
        await toggleTaskCompletion(taskId);

      if (result === false) {
        throw new Error('Update failed');
      }

      Alert.alert(
        'Task Updated',
        task.completed
          ? 'Task marked as active.'
          : 'Great work! Task marked as completed.'
      );
    } catch (error) {
      Alert.alert(
        'Update Failed',
        'Unable to update the task. Please try again.'
      );
    } finally {
      setProcessing(false);
    }
  };

  // Confirm deletion before removing a task.
  const handleDeleteTask = (taskId) => {
    if (processing) return;

    const task = tasks.find(
      (item) => item.id === taskId
    );

    if (!task) return;

    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',

          onPress: async () => {
            setProcessing(true);

            try {
              const result =
                await deleteTask(taskId);

              if (result === false) {
                throw new Error(
                  'Deletion failed'
                );
              }

              Alert.alert(
                'Task Deleted',
                'The task was removed successfully.'
              );
            } catch (error) {
              Alert.alert(
                'Deletion Failed',
                'Unable to delete the task. Please try again.'
              );
            } finally {
              setProcessing(false);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  // Reusable task statistics component.
  const renderStatistic = (
    label,
    value,
    color
  ) => (
    <View style={styles.statistic}>
      <Text
        style={[
          styles.statisticValue,
          { color },
        ]}
      >
        {value}
      </Text>

      <Text
        style={[
          styles.statisticLabel,
          { color: colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </View>
  );

  // Render the introductory content,
  // statistics and filtering controls.
  const renderHeader = () => (
    <View>
      <Text
        accessibilityRole="header"
        style={[
          styles.heading,
          { color: colors.primary },
        ]}
      >
        Stay organized
      </Text>

      <Text
        style={[
          styles.description,
          { color: colors.textSecondary },
        ]}
      >
        Manage your academic responsibilities
        and stay ahead of your deadlines.
      </Text>

      {/* Academic task statistics */}
      <View
        style={[
          styles.statisticsCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        {renderStatistic(
          'Total',
          tasksLoading || taskError
            ? '—'
            : totalTasks,
          colors.primary
        )}

        <View
          style={[
            styles.statisticDivider,
            { backgroundColor: colors.border },
          ]}
        />

        {renderStatistic(
          'Active',
          tasksLoading || taskError
            ? '—'
            : activeTasks,
          colors.warning
        )}

        <View
          style={[
            styles.statisticDivider,
            { backgroundColor: colors.border },
          ]}
        />

        {renderStatistic(
          'Completed',
          tasksLoading || taskError
            ? '—'
            : completedTasks,
          colors.success
        )}
      </View>

      {/* Task creation button */}
      <PrimaryButton
        title="Add Task"
        icon="add-circle-outline"
        onPress={handleAddTask}
        disabled={
          processing ||
          tasksLoading ||
          Boolean(taskError)
        }
      />

      {/* Task filtering controls */}
      <View
        style={[
          styles.filterContainer,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        {FILTERS.map((filter) => {
          const selected =
            selectedFilter === filter;

          return (
            <Pressable
              key={filter}
              onPress={() =>
                setSelectedFilter(filter)
              }
              accessibilityRole="button"
              accessibilityLabel={
                `Show ${filter.toLowerCase()} tasks`
              }
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.filterButton,
                {
                  backgroundColor: selected
                    ? colors.primary
                    : colors.surface,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: selected
                      ? colors.onPrimary
                      : colors.textSecondary,
                  },
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.listHeading}>
        <Text
          accessibilityRole="header"
          style={[
            styles.sectionTitle,
            { color: colors.text },
          ]}
        >
          {selectedFilter === 'All'
            ? 'All tasks'
            : `${selectedFilter} tasks`}
        </Text>

        <Text
          accessibilityLiveRegion="polite"
          style={[
            styles.resultCount,
            { color: colors.textSecondary },
          ]}
        >
          {tasksLoading
            ? 'Loading...'
            : `${filteredTasks.length} ${
                filteredTasks.length === 1
                  ? 'task'
                  : 'tasks'
              }`}
        </Text>
      </View>

      {/* Feedback during task operations */}
      {processing && (
        <View
          style={[
            styles.processingBanner,
            {
              backgroundColor:
                colors.primaryLight,
            },
          ]}
        >
          <ActivityIndicator
            size="small"
            color={colors.primary}
          />

          <Text
            accessibilityLiveRegion="polite"
            style={[
              styles.processingText,
              { color: colors.primary },
            ]}
          >
            Updating your tasks...
          </Text>
        </View>
      )}

      {taskError && tasks.length > 0 && (
        <EmptyState
          icon="alert-circle-outline"
          title="Task information unavailable"
          message={taskError}
          actionLabel="Try Again"
          onAction={loadTasks}
        />
      )}
    </View>
  );

  // Display the correct empty or error state.
  const renderEmptyState = () => {
    if (tasksLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text
            style={[
              styles.loadingText,
              { color: colors.textSecondary },
            ]}
          >
            Loading your tasks...
          </Text>
        </View>
      );
    }

    if (taskError) {
      return (
        <EmptyState
          icon="alert-circle-outline"
          title="Unable to load tasks"
          message={taskError}
          actionLabel="Try Again"
          onAction={loadTasks}
        />
      );
    }

    if (selectedFilter === 'Completed') {
      return (
        <EmptyState
          icon="checkmark-done-outline"
          title="No completed tasks"
          message="Completed tasks will appear here."
          actionLabel="View All Tasks"
          onAction={() =>
            setSelectedFilter('All')
          }
        />
      );
    }

    if (selectedFilter === 'Active') {
      return (
        <EmptyState
          icon="checkmark-circle-outline"
          title="No active tasks"
          message="You have no outstanding tasks."
          actionLabel="Add Task"
          onAction={handleAddTask}
        />
      );
    }

    return (
      <EmptyState
        icon="clipboard-outline"
        title="No tasks yet"
        message="Create your first academic task and start organizing your responsibilities."
        actionLabel="Add Task"
        onAction={handleAddTask}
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
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) =>
          String(item.id)
        }
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onToggle={handleToggleTask}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            disabled={
              processing ||
              tasksLoading ||
              Boolean(taskError)
            }
          />
        )}
        contentContainerStyle={
          styles.listContent
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  listContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    padding: 18,
    paddingBottom: 30,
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

  statisticsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 8,
    marginBottom: 18,
  },

  statistic: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },

  statisticValue: {
    fontSize: 30,
    fontWeight: '800',
  },

  statisticLabel: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 5,
  },

  statisticDivider: {
    width: 1,
    height: 40,
  },

  filterContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 14,
    padding: 5,
    gap: 4,
    marginTop: 22,
    marginBottom: 12,
  },

  filterButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },

  filterText: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },

  listHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginVertical: 14,
  },

  sectionTitle: {
    flex: 1,
    fontSize: 19,
    fontWeight: '800',
  },

  resultCount: {
    fontSize: 13,
  },

  processingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 14,
    gap: 10,
    marginBottom: 14,
  },

  processingText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },

  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 45,
    gap: 14,
  },

  loadingText: {
    fontSize: 14,
  },
});

export default TaskPlannerScreen;
