
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: TaskContext.js
 *
 * Purpose:
 * Manages academic tasks across the application
 * and persists task information using AsyncStorage.
 *
 * Contribution:
 * Individual application development and task management.
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from 'react';

import {
  saveData,
  loadData,
  STORAGE_KEYS,
} from '../services/storageService';

// Create a shared context for academic tasks.
const TaskContext = createContext(null);

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksSaving, setTasksSaving] = useState(false);
  const [taskError, setTaskError] = useState(null);

  const savingRef = useRef(false);
  const tasksRef = useRef([]);

  // Retrieve previously saved tasks.
  const loadTasks = async () => {
    setTasksLoading(true);
    setTaskError(null);

    try {
      const savedTasks = await loadData(
        STORAGE_KEYS.TASKS,
        []
      );

      if (!Array.isArray(savedTasks)) {
        throw new Error('Invalid stored task data.');
      }

      tasksRef.current = savedTasks;
      setTasks(savedTasks);
    } catch (error) {
      setTaskError('Unable to load academic tasks.');
    } finally {
      setTasksLoading(false);
    }
  };

  // Load tasks when the application starts.
  useEffect(() => {
    loadTasks();
  }, []);

  // Save changes before updating the displayed tasks.
  const persistTasks = async (updateFunction) => {
    if (tasksLoading || taskError || savingRef.current) {
      throw new Error(
        'Tasks are currently unavailable. Please try again.'
      );
    }

    savingRef.current = true;
    setTasksSaving(true);

    try {
      const updatedTasks = updateFunction(
        tasksRef.current
      );

      await saveData(
        STORAGE_KEYS.TASKS,
        updatedTasks
      );

      tasksRef.current = updatedTasks;
      setTasks(updatedTasks);

      return true;
    } finally {
      savingRef.current = false;
      setTasksSaving(false);
    }
  };

  // Create a new academic task.
  const addTask = async (taskData) => {
    const newTask = {
      ...taskData,
      id: `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 10)}`,
      completed: taskData.completed === true,
      createdAt: new Date().toISOString(),
    };

    await persistTasks((currentTasks) => [
      ...currentTasks,
      newTask,
    ]);

    return newTask;
  };

  // Update an existing academic task.
  const updateTask = async (taskId, updatedData) => {
    return persistTasks((currentTasks) => {
      if (!currentTasks.some(
        (task) => task.id === taskId
      )) {
        throw new Error('Task not found.');
      }

      return currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              ...updatedData,
              id: task.id,
            }
          : task
      );
    });
  };

  // Toggle a task between active and completed.
  const toggleTaskCompletion = async (taskId) => {
    return persistTasks((currentTasks) => {
      if (!currentTasks.some(
        (task) => task.id === taskId
      )) {
        throw new Error('Task not found.');
      }

      return currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: !task.completed,
            }
          : task
      );
    });
  };

  // Permanently delete a selected task.
  const deleteTask = async (taskId) => {
    return persistTasks((currentTasks) =>
      currentTasks.filter(
        (task) => task.id !== taskId
      )
    );
  };

  // Calculate the number of incomplete tasks.
  const incompleteTaskCount = tasks.filter(
    (task) => !task.completed
  ).length;

  // Retrieve the next three incomplete tasks
  // ordered by their due dates.
  const upcomingTasks = tasks
    .filter((task) => !task.completed)
    .sort((a, b) =>
      a.dueDate.localeCompare(b.dueDate)
    )
    .slice(0, 3);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        tasksLoading,
        tasksSaving,
        taskError,
        loadTasks,
        addTask,
        updateTask,
        toggleTaskCompletion,
        deleteTask,
        incompleteTaskCount,
        upcomingTasks,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

// Custom hook for accessing academic tasks.
export const useTasks = () => {
  const context = useContext(TaskContext);

  if (!context) {
    throw new Error(
      'useTasks must be used inside TaskProvider.'
    );
  }

  return context;
};
