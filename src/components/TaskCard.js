
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: TaskCard.js
 *
 * Purpose:
 * Displays academic task information and provides
 * controls for completion, editing and deletion.
 *
 * Contribution:
 * Individual task interface and animation development.
 */

import React, { useRef } from 'react';

import {
  View,
  Text,
  Pressable,
  Animated,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const TaskCard = ({
  task,
  onToggle,
  onEdit,
  onDelete,
  disabled = false,
}) => {
  const { colors } = useTheme();

  const scale = useRef(
    new Animated.Value(1)
  ).current;

  // Select a colour based on task priority.
  const priorityColors = {
    High: colors.highPriority,
    Medium: colors.mediumPriority,
    Low: colors.lowPriority,
  };

  const priorityColor =
    priorityColors[task.priority] ||
    colors.textSecondary;

  // Format a stored YYYY-MM-DD date for display.
  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';

    const date = new Date(
      `${dateString}T00:00:00`
    );

    if (Number.isNaN(date.getTime())) {
      return 'Invalid date';
    }

    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Animate the completion control when pressed.
  const handleToggle = () => {
    if (disabled || !onToggle) return;

    scale.stopAnimation();
    scale.setValue(1);

    Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.75,
        duration: 100,
        useNativeDriver: true,
      }),

      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();

    onToggle(task.id);
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.header}>
        {onToggle && (
          <Pressable
            onPress={handleToggle}
            disabled={disabled}
            accessibilityRole="checkbox"
            accessibilityLabel={
              `Complete ${task.title}`
            }
            accessibilityState={{
              checked: task.completed,
              disabled,
            }}
            style={styles.checkButton}
          >
            <Animated.View
              style={{
                transform: [{ scale }],
              }}
            >
              <Ionicons
                name={
                  task.completed
                    ? 'checkmark-circle'
                    : 'ellipse-outline'
                }
                size={29}
                color={colors.primary}
              />
            </Animated.View>
          </Pressable>
        )}

        <View style={styles.taskInformation}>
          <Text
            style={[
              styles.title,
              {
                color: colors.text,
                textDecorationLine:
                  task.completed
                    ? 'line-through'
                    : 'none',
              },
            ]}
          >
            {task.title}
          </Text>

          <Text
            style={[
              styles.course,
              { color: colors.textSecondary },
            ]}
          >
            {task.course}
          </Text>
        </View>
      </View>

      <View style={styles.dateRow}>
        <Ionicons
          name="calendar-outline"
          size={18}
          color={colors.textSecondary}
        />

        <Text
          style={[
            styles.dateText,
            { color: colors.textSecondary },
          ]}
        >
          Due: {formatDate(task.dueDate)}
        </Text>
      </View>

      <View style={styles.badgeRow}>
        <View
          style={[
            styles.badge,
            {
              backgroundColor:
                `${priorityColor}18`,
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { color: priorityColor },
            ]}
          >
            {task.priority} priority
          </Text>
        </View>

        <View
          style={[
            styles.badge,
            {
              backgroundColor:
                colors.primaryLight,
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { color: colors.primary },
            ]}
          >
            {task.completed
              ? 'Completed'
              : 'Active'}
          </Text>
        </View>
      </View>

      {(onEdit || onDelete) && (
        <View
          style={[
            styles.actions,
            { borderTopColor: colors.border },
          ]}
        >
          {onEdit && (
            <Pressable
              disabled={disabled}
              onPress={() => onEdit(task)}
              accessibilityRole="button"
              accessibilityLabel={
                `Edit ${task.title}`
              }
              accessibilityState={{ disabled }}
              style={styles.actionButton}
            >
              <Ionicons
                name="create-outline"
                size={20}
                color={colors.primary}
              />

              <Text
                style={[
                  styles.actionText,
                  { color: colors.primary },
                ]}
              >
                Edit
              </Text>
            </Pressable>
          )}

          {onDelete && (
            <Pressable
              disabled={disabled}
              onPress={() => onDelete(task.id)}
              accessibilityRole="button"
              accessibilityLabel={
                `Delete ${task.title}`
              }
              accessibilityState={{ disabled }}
              style={styles.actionButton}
            >
              <Ionicons
                name="trash-outline"
                size={20}
                color={colors.danger}
              />

              <Text
                style={[
                  styles.actionText,
                  { color: colors.danger },
                ]}
              >
                Delete
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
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
    gap: 8,
  },

  checkButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  taskInformation: {
    flex: 1,
  },

  title: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 23,
  },

  course: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },

  dateText: {
    fontSize: 14,
    flexShrink: 1,
  },

  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },

  badge: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },

  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 4,
    gap: 10,
  },

  actionButton: {
    minHeight: 48,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },

  actionText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default TaskCard;
