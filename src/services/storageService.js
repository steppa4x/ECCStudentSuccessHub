
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: storageService.js
 *
 * Purpose:
 * Provides reusable functions for saving and retrieving
 * application data using AsyncStorage.
 *
 * Contribution:
 * Individual application development and data management.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Unique storage keys used throughout the application.
export const STORAGE_KEYS = {
  TASKS: '@ecc_student_hub_tasks',
  THEME: '@ecc_student_hub_theme',
  STUDENT_NAME: '@ecc_student_hub_student_name',
};

/**
 * Saves a JavaScript value to local device storage.
 */
export const saveData = async (key, value) => {
  try {
    const jsonValue = JSON.stringify(value);

    await AsyncStorage.setItem(key, jsonValue);

    return true;
  } catch (error) {
    console.error('Error saving data:', error);

    throw new Error('Unable to save data. Please try again.');
  }
};

/**
 * Retrieves a stored value and converts it back
 * into its original JavaScript format.
 */
export const loadData = async (key, defaultValue = null) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);

    return jsonValue !== null
      ? JSON.parse(jsonValue)
      : defaultValue;
  } catch (error) {
    console.error('Error loading data:', error);

    throw new Error('Unable to load saved data.');
  }
};

/**
 * Removes a specific item from local device storage.
 */
export const removeData = async (key) => {
  try {
    await AsyncStorage.removeItem(key);

    return true;
  } catch (error) {
    console.error('Error removing data:', error);

    throw new Error('Unable to remove saved data.');
  }
};
