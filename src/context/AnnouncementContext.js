
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: AnnouncementContext.js
 *
 * Purpose:
 * Shares announcement data across application screens
 * and manages loading, refreshing and error states.
 *
 * Contribution:
 * Individual application development and API state management.
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from 'react';

import {
  fetchAnnouncements,
} from '../services/announcementService';

// Create a shared announcement context.
const AnnouncementContext = createContext(null);

export const AnnouncementProvider = ({
  children,
}) => {
  const [announcements, setAnnouncements] =
    useState([]);

  const [announcementsLoading, setAnnouncementsLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [announcementError, setAnnouncementError] =
    useState(null);

  const requestRef = useRef(false);

  // Retrieve announcements and manage request states.
  const loadAnnouncements = async (
    isRefresh = false
  ) => {
    if (requestRef.current) return;

    requestRef.current = true;
    setAnnouncementError(null);

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setAnnouncementsLoading(true);
    }

    try {
      const data = await fetchAnnouncements();

      setAnnouncements(data);
    } catch (error) {
      setAnnouncementError(
        error.message ||
          'Unable to load announcements.'
      );
    } finally {
      setAnnouncementsLoading(false);
      setRefreshing(false);
      requestRef.current = false;
    }
  };

  // Retrieve announcements when the app starts.
  useEffect(() => {
    loadAnnouncements();
  }, []);

  // Refresh announcements when requested.
  const refreshAnnouncements = async () => {
    await loadAnnouncements(true);
  };

  // Retrieve the three most recent announcements
  // for display on the Dashboard.
  const recentAnnouncements =
    announcements.slice(0, 3);

  return (
    <AnnouncementContext.Provider
      value={{
        announcements,
        announcementsLoading,
        refreshing,
        announcementError,
        loadAnnouncements,
        refreshAnnouncements,
        recentAnnouncements,
      }}
    >
      {children}
    </AnnouncementContext.Provider>
  );
};

// Custom hook for accessing announcement data.
export const useAnnouncements = () => {
  const context = useContext(
    AnnouncementContext
  );

  if (!context) {
    throw new Error(
      'useAnnouncements must be used inside AnnouncementProvider.'
    );
  }

  return context;
};
