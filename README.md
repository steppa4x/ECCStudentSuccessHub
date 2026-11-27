# ECC Student Success Hub

**Organize. Achieve. Succeed.**

Developed by **Joshua McAnuff** for the Mobile Application Development course at Excelsior Community College. This is an individual academic project (version 1.0.0).

## Purpose and features
I built this application to give ECC students a convenient place to manage coursework and deadlines. The welcome screen leads to a personalized dashboard, with quick access to the task planner and announcements. Students can search and refresh 12 sample notices, create and edit tasks, set due dates and priorities, mark work complete, and filter their task list. Tasks and appearance preferences are saved locally. Notices are not official college updates; granting permission does not schedule reminders.

## Android builds
- [Preview APK](https://expo.dev/accounts/steppa4x/projects/ecc-student-success-hub/builds/2a8ff03f-b20f-4361-83b6-4e7cdeaa8ace) — installed and tested on Android.
- [Production AAB](https://expo.dev/accounts/steppa4x/projects/ecc-student-success-hub/builds/5b8991f3-99f0-4302-b2da-ed5bbf346a7f) — successfully built; not published to Google Play.

## Run locally
Install Node.js and Git, then run:

```sh
git clone https://github.com/steppa4x/ECCStudentSuccessHub.git
cd ECCStudentSuccessHub
npm ci
npx expo start
```
Use the standalone APK for notification permission testing.

## Architecture and code documentation
- `App.js`: application entry and provider composition.
- `src/navigation/AppNavigator.js`: stack and tab navigation.
- `src/screens/`: Welcome, Dashboard, Announcements, AnnouncementDetails, TaskPlanner, AddEditTask and Settings screens.
- `src/context/`: TaskContext, ThemeContext and AnnouncementContext for shared state.
- `src/components/`: reusable AnnouncementCard, TaskCard, EmptyState and PrimaryButton.
- `src/services/`: announcementService and storageService for demonstration data and persistence.
- `src/constants/colors.js`: theme palette.
- `assets/`: original launcher and splash branding.
- `app.json` and `eas.json`: Expo configuration and build profiles.

Technologies: React Native, Expo, JavaScript, React Navigation, React hooks, Context API, AsyncStorage and Expo Notifications.

## Screenshots
<img src="docs/screenshots/03-welcome-screen.jpg" width="190" alt="welcome-screen">
<img src="docs/screenshots/04-dashboard.jpg" width="190" alt="dashboard">
<img src="docs/screenshots/05-announcements.jpg" width="190" alt="announcements">
<img src="docs/screenshots/08-task-planner.jpg" width="190" alt="task-planner">
<img src="docs/screenshots/13-settings.jpg" width="190" alt="settings">

## Documentation
- [User manual](docs/User-Manual.pdf)
- [Testing report](docs/Testing-Report.pdf)
- [Android publishing guide](docs/Android-Publishing-Guide.pdf)

## Testing and contribution
I completed 21 manual acceptance checks on the installed Android APK, with all checks passing. My individual contribution covered the application implementation, original branding, testing, Android build configuration and project documentation.
