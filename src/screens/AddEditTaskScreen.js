
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: AddEditTaskScreen.js
 *
 * Purpose:
 * Provides a reusable form for creating and
 * editing academic tasks with input validation.
 *
 * Contribution:
 * Individual form development, date validation,
 * priority selection and persistent task saving.
 */

import React, {
  useState,
  useEffect,
} from 'react';

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Switch,
} from 'react-native';

import DateTimePicker from
  '@react-native-community/datetimepicker';

import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';

import PrimaryButton from
  '../components/PrimaryButton';

const PRIORITIES = [
  'Low',
  'Medium',
  'High',
];

// Convert a local Date object into YYYY-MM-DD.
// Using local values prevents UTC date shifts.
const formatStorageDate = (date) => {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

// Validate that a date is a real calendar date.
const parseDate = (value) => {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return null;
  }

  const [year, month, day] =
    value.split('-').map(Number);

  const date = new Date(
    year,
    month - 1,
    day
  );

  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

// Convert the stored date into readable text.
const formatDisplayDate = (value) => {
  const date = parseDate(value);

  if (!date) {
    return 'Select a due date';
  }

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const AddEditTaskScreen = ({
  route,
  navigation,
}) => {
  const { colors, isDarkMode } = useTheme();

  const {
    addTask,
    updateTask,
  } = useTasks();

  // Determine whether the form is being used
  // to create or edit an existing task.
  const existingTask = route.params?.task;

  const isEditing = Boolean(existingTask);

  const [title, setTitle] = useState(
    existingTask?.title || ''
  );

  const [course, setCourse] = useState(
    existingTask?.course || ''
  );

  const [dueDate, setDueDate] = useState(
    existingTask?.dueDate || ''
  );

  const [priority, setPriority] = useState(
    existingTask?.priority || 'Medium'
  );

  const [completed, setCompleted] = useState(
    existingTask?.completed || false
  );

  const [showDatePicker, setShowDatePicker] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [errors, setErrors] =
    useState({});

  // Update the navigation title according
  // to the current form mode.
  useEffect(() => {
    navigation.setOptions({
      title: isEditing
        ? 'Edit Task'
        : 'Add Task',
    });
  }, [navigation, isEditing]);

  // Clear a field error after user interaction.
  const clearError = (field) => {
    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  // Validate all required task fields.
  const validateForm = () => {
    const newErrors = {};

    if (!title.trim()) {
      newErrors.title =
        'Please enter a task title.';
    }

    if (!course.trim()) {
      newErrors.course =
        'Please enter a course or module.';
    }

    const selectedDate = parseDate(dueDate);

    if (!selectedDate) {
      newErrors.dueDate =
        'Please select a valid due date.';
    } else {
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      // Prevent new tasks from being assigned
      // a due date that has already passed.
      // Existing overdue tasks may retain
      // their original due date.
      const unchangedExistingDate =
        isEditing &&
        dueDate === existingTask.dueDate;

      if (
        selectedDate < today &&
        !unchangedExistingDate
      ) {
        newErrors.dueDate =
          'The due date cannot be in the past.';
      }
    }

    if (!PRIORITIES.includes(priority)) {
      newErrors.priority =
        'Please select a valid priority.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Handle selection from the native date picker.
  const handleDateChange = (event, date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (
      event.type === 'dismissed' ||
      !date ||
      Number.isNaN(date.getTime())
    ) {
      return;
    }

    setDueDate(formatStorageDate(date));
    clearError('dueDate');
  };

  // Validate and persist the task.
  const handleSaveTask = async () => {
    if (saving) return;

    if (!validateForm()) {
      Alert.alert(
        'Check Your Information',
        'Please correct the highlighted fields before saving.'
      );

      return;
    }

    setSaving(true);

    const taskData = {
      title: title.trim(),
      course: course.trim(),
      dueDate,
      priority,
      completed,
    };

    try {
      let result;

      if (isEditing) {
        result = await updateTask(
          existingTask.id,
          taskData
        );
      } else {
        result = await addTask(taskData);
      }

      if (result === false) {
        throw new Error('Task saving failed');
      }

      Alert.alert(
        'Success',
        isEditing
          ? 'Your task was updated successfully.'
          : 'Your task was created successfully.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false }
      );
    } catch (error) {
      Alert.alert(
        'Unable to Save',
        'Your task could not be saved. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Allow the user to discard form changes.
  const handleCancel = () => {
    if (saving) return;

    Alert.alert(
      'Discard Changes?',
      'Any unsaved changes will be lost.',
      [
        {
          text: 'Keep Editing',
          style: 'cancel',
        },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  // Reusable form error message.
  const renderError = (field) => {
    if (!errors[field]) {
      return null;
    }

    return (
      <View style={styles.errorRow}>
        <Ionicons
          name="alert-circle-outline"
          size={17}
          color={colors.danger}
        />

        <Text
          accessibilityLiveRegion="polite"
          style={[
            styles.errorText,
            { color: colors.danger },
          ]}
        >
          {errors[field]}
        </Text>
      </View>
    );
  };

  // Determine the visual colour of a priority.
  const getPriorityColor = (value) => {
    switch (value) {
      case 'High':
        return colors.danger;

      case 'Medium':
        return colors.warning;

      default:
        return colors.success;
    }
  };

  return (
    <KeyboardAvoidingView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }
    >
      <ScrollView
        contentContainerStyle={
          styles.scrollContent
        }
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>

          {/* Form introduction */}
          <View
            style={[
              styles.introIcon,
              {
                backgroundColor:
                  colors.primaryLight,
              },
            ]}
          >
            <Ionicons
              name={
                isEditing
                  ? 'create-outline'
                  : 'clipboard-outline'
              }
              size={32}
              color={colors.primary}
            />
          </View>

          <Text
            accessibilityRole="header"
            style={[
              styles.heading,
              { color: colors.primary },
            ]}
          >
            {isEditing
              ? 'Edit your task'
              : 'Create a task'}
          </Text>

          <Text
            style={[
              styles.description,
              { color: colors.textSecondary },
            ]}
          >
            {isEditing
              ? 'Update your academic task information.'
              : 'Plan your academic work and stay ahead of your deadlines.'}
          </Text>

          {/* Main task form */}
          <View
            style={[
              styles.formCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >

            {/* Task title */}
            <Text
              style={[
                styles.label,
                { color: colors.text },
              ]}
            >
              Task title *
            </Text>

            <TextInput
              value={title}
              onChangeText={(value) => {
                setTitle(value);
                clearError('title');
              }}
              placeholder="e.g. Mobile App Project"
              placeholderTextColor={
                colors.textSecondary
              }
              accessibilityLabel="Task title, required"
              maxLength={100}
              editable={!saving}
              autoCapitalize="sentences"
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor:
                    colors.background,
                  borderColor: errors.title
                    ? colors.danger
                    : colors.border,
                },
              ]}
            />

            {renderError('title')}

            {/* Course or module */}
            <Text
              style={[
                styles.label,
                styles.fieldSpacing,
                { color: colors.text },
              ]}
            >
              Course / Module *
            </Text>

            <TextInput
              value={course}
              onChangeText={(value) => {
                setCourse(value);
                clearError('course');
              }}
              placeholder="e.g. Mobile Development"
              placeholderTextColor={
                colors.textSecondary
              }
              accessibilityLabel="Course or module, required"
              maxLength={100}
              editable={!saving}
              autoCapitalize="words"
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor:
                    colors.background,
                  borderColor: errors.course
                    ? colors.danger
                    : colors.border,
                },
              ]}
            />

            {renderError('course')}

            {/* Due date selection */}
            <Text
              style={[
                styles.label,
                styles.fieldSpacing,
                { color: colors.text },
              ]}
            >
              Due date *
            </Text>

            <Pressable
              onPress={() =>
                setShowDatePicker(true)
              }
              disabled={saving}
              accessibilityRole="button"
              accessibilityLabel={
                `Select due date. ${formatDisplayDate(dueDate)}`
              }
              style={({ pressed }) => [
                styles.dateButton,
                {
                  backgroundColor:
                    colors.background,
                  borderColor: errors.dueDate
                    ? colors.danger
                    : colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Ionicons
                name="calendar-outline"
                size={23}
                color={colors.primary}
              />

              <Text
                style={[
                  styles.dateText,
                  {
                    color: dueDate
                      ? colors.text
                      : colors.textSecondary,
                  },
                ]}
              >
                {formatDisplayDate(dueDate)}
              </Text>

              <Ionicons
                name="chevron-down"
                size={18}
                color={colors.textSecondary}
              />
            </Pressable>

            {showDatePicker && (
              <View>
                <DateTimePicker
                  value={
                    parseDate(dueDate) ||
                    new Date()
                  }
                  mode="date"
                  display={
                    Platform.OS === 'ios'
                      ? 'spinner'
                      : 'default'
                  }
                  onChange={handleDateChange}
                  themeVariant={
                    isDarkMode
                      ? 'dark'
                      : 'light'
                  }
                />

                {Platform.OS === 'ios' && (
                  <PrimaryButton
                    title="Confirm Date"
                    onPress={() => {
                      if (!parseDate(dueDate)) {
                        setDueDate(
                          formatStorageDate(
                            new Date()
                          )
                        );
                        clearError('dueDate');
                      }

                      setShowDatePicker(false);
                    }}
                  />
                )}
              </View>
            )}

            {renderError('dueDate')}

            {/* Priority selection */}
            <Text
              style={[
                styles.label,
                styles.fieldSpacing,
                { color: colors.text },
              ]}
            >
              Priority *
            </Text>

            <View style={styles.priorityRow}>
              {PRIORITIES.map((value) => {
                const selected =
                  priority === value;

                return (
                  <Pressable
                    key={value}
                    disabled={saving}
                    onPress={() => {
                      setPriority(value);
                      clearError('priority');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={
                      `${value} priority`
                    }
                    accessibilityState={{
                      selected,
                    }}
                    style={({ pressed }) => [
                      styles.priorityButton,
                      {
                        backgroundColor: selected
                          ? colors.primary
                          : colors.background,

                        borderColor: selected
                          ? colors.primary
                          : colors.border,

                        opacity:
                          pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        selected
                          ? 'checkmark-circle'
                          : 'flag-outline'
                      }
                      size={18}
                      color={
                        selected
                          ? colors.onPrimary
                          : getPriorityColor(value)
                      }
                    />

                    <Text
                      style={[
                        styles.priorityText,
                        {
                          color: selected
                            ? colors.onPrimary
                            : colors.text,
                        },
                      ]}
                    >
                      {value}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {renderError('priority')}

            {/* Task completion status */}
            {isEditing && (
              <View
                style={[
                  styles.statusRow,
                  { borderColor: colors.border },
                ]}
              >
                <View style={styles.statusContent}>
                  <Text
                    style={[
                      styles.label,
                      { color: colors.text },
                    ]}
                  >
                    Completed
                  </Text>

                  <Text
                    style={[
                      styles.statusDescription,
                      {
                        color:
                          colors.textSecondary,
                      },
                    ]}
                  >
                    Mark this task as completed.
                  </Text>
                </View>

                <Switch
                  value={completed}
                  onValueChange={setCompleted}
                  disabled={saving}
                  accessibilityLabel="Task completion status"
                  trackColor={{
                    false: colors.border,
                    true: colors.primary,
                  }}
                  thumbColor="#FFFFFF"
                />
              </View>
            )}

            <Text
              style={[
                styles.requiredText,
                { color: colors.textSecondary },
              ]}
            >
              * Required fields
            </Text>
          </View>

          {/* Helpful information */}
          <View
            style={[
              styles.infoBox,
              {
                backgroundColor:
                  colors.primaryLight,
              },
            ]}
          >
            <Ionicons
              name="information-circle-outline"
              size={24}
              color={colors.primary}
            />

            <Text
              style={[
                styles.infoText,
                { color: colors.primary },
              ]}
            >
              Choose a realistic deadline and
              priority to help manage your
              academic responsibilities.
            </Text>
          </View>

          {/* Form submission */}
          <PrimaryButton
            title={
              isEditing
                ? 'Update Task'
                : 'Save Task'
            }
            icon="save-outline"
            onPress={handleSaveTask}
            loading={saving}
            loadingText="Saving task..."
            disabled={saving}
          />

          {/* Cancel form */}
          <Pressable
            onPress={handleCancel}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel="Cancel task form"
            style={({ pressed }) => [
              styles.cancelButton,
              {
                borderColor: colors.border,
                backgroundColor: colors.surface,
                opacity:
                  saving || pressed ? 0.6 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.cancelText,
                { color: colors.text },
              ]}
            >
              Cancel
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 32,
  },

  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    padding: 18,
  },

  introIcon: {
    width: 62,
    height: 62,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  heading: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },

  description: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 22,
  },

  formCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 9,
  },

  fieldSpacing: {
    marginTop: 22,
  },

  input: {
    minHeight: 54,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },

  dateButton: {
    minHeight: 54,
    borderWidth: 1,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
  },

  dateText: {
    flex: 1,
    fontSize: 15,
  },

  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },

  priorityButton: {
    flex: 1,
    minHeight: 54,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 6,
  },

  priorityText: {
    fontSize: 13,
    fontWeight: '700',
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    marginTop: 24,
    paddingTop: 20,
    gap: 12,
  },

  statusContent: {
    flex: 1,
  },

  statusDescription: {
    fontSize: 12,
    lineHeight: 18,
  },

  requiredText: {
    fontSize: 12,
    marginTop: 22,
  },

  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 7,
  },

  errorText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },

  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 15,
    gap: 10,
    marginVertical: 20,
  },

  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 21,
  },

  cancelButton: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },

  cancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
});

export default AddEditTaskScreen;
