
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: announcementService.js
 *
 * Purpose:
 * Retrieves demonstration records from a REST API
 * and presents them as sample college announcements.
 *
 * Note:
 * These announcements are demonstration content,
 * not official notices issued by the college.
 *
 * Contribution:
 * Individual API integration and content development.
 */

const API_URL =
  'https://jsonplaceholder.typicode.com/posts?_limit=12';

// Sample academic announcement content.
const sampleAnnouncements = [
  {
    title: 'Examination Timetable Notice',
    category: 'Academic Affairs',
    date: '2026-11-26',
    body:
      'Students are encouraged to review their examination schedules and prepare for upcoming assessments. Contact your department for official timetable information.',
  },
  {
    title: 'Library Services Update',
    category: 'Library',
    date: '2026-11-25',
    body:
      'Students are reminded to utilize the library and its academic resources. Please return borrowed materials by their assigned due dates.',
  },
  {
    title: 'Academic Assignment Reminder',
    category: 'Academic Affairs',
    date: '2026-11-24',
    body:
      'Students should review their course requirements and submit outstanding assignments before the deadlines established by their lecturers.',
  },
  {
    title: 'Career Development Workshop',
    category: 'Student Services',
    date: '2026-11-23',
    body:
      'A sample career development workshop highlights resume writing, interview preparation and professional communication skills.',
  },
  {
    title: 'Student Registration Reminder',
    category: 'Registry',
    date: '2026-11-22',
    body:
      'Students are encouraged to review their registration status and contact the Registry regarding outstanding registration requirements.',
  },
  {
    title: 'Campus Technology Services',
    category: 'Information Technology',
    date: '2026-11-21',
    body:
      'Students experiencing difficulties with academic technology services should seek assistance from the appropriate college support department.',
  },
  {
    title: 'Student Wellness Awareness',
    category: 'Student Services',
    date: '2026-11-20',
    body:
      'Students are encouraged to maintain a healthy balance between academic responsibilities, rest and personal wellbeing.',
  },
  {
    title: 'Academic Advising Reminder',
    category: 'Academic Affairs',
    date: '2026-11-19',
    body:
      'Students requiring guidance with course selection or academic progress are encouraged to consult their academic advisors.',
  },
  {
    title: 'Campus Cleanliness Initiative',
    category: 'Campus Life',
    date: '2026-11-18',
    body:
      'Members of the college community are encouraged to maintain a clean and welcoming campus environment.',
  },
  {
    title: 'Scholarship Information Reminder',
    category: 'Student Services',
    date: '2026-11-17',
    body:
      'Students interested in financial assistance should consult the relevant college department for verified scholarship opportunities and eligibility requirements.',
  },
  {
    title: 'Study Skills and Time Management',
    category: 'Academic Support',
    date: '2026-11-16',
    body:
      'Students are encouraged to develop effective study schedules, prioritize academic tasks and prepare early for assessments.',
  },
  {
    title: 'Student Clubs and Activities',
    category: 'Campus Life',
    date: '2026-11-15',
    body:
      'Participation in student clubs and extracurricular activities can support leadership, teamwork and personal development.',
  },
];

// Retrieve announcement records from the API.
export const fetchAnnouncements = async () => {
  const controller = new AbortController();

  // Prevent requests from loading indefinitely.
  const timeout = setTimeout(() => {
    controller.abort();
  }, 15000);

  try {
    const response = await fetch(API_URL, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(
        `Server error: ${response.status}`
      );
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error('Invalid announcement data.');
    }

    // Convert retrieved records into college-style notices.
    const announcements = data
      .slice(0, sampleAnnouncements.length)
      .map((post, index) => ({
        id: String(post.id),
        ...sampleAnnouncements[index],
        isSample: true,
      }));

    // Display the most recent announcements first.
    return announcements.sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  } catch (error) {
    console.warn(
      'Announcement retrieval failed:',
      error.message
    );

    if (error.name === 'AbortError') {
      throw new Error(
        'The request timed out. Please try again.'
      );
    }

    throw new Error(
      'Unable to retrieve announcements. Check your internet connection and try again.'
    );
  } finally {
    clearTimeout(timeout);
  }
};
