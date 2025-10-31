# Project Requirements Document (PRD)

## 1. Project Overview

“Cute Bear Assistant” is an iOS mobile app that brightens users’ day with randomized, animated bear notifications and offers an in-app “Curtain” share extension to quickly summarize any selected text or web link. On launch, the app registers the user’s device for push notifications, then sends a short motivational message—featuring a looping bear animation—at a random time between 9 AM and 11 PM local time. When the user selects text or a URL in any app, they can share it to the “Curtain” extension and instantly receive a concise, AI-generated summary.

This project tackles two needs: 1) maintaining user engagement with timely, delightful reminders, and 2) streamlining on-the-go content comprehension via AI summarization. By reusing the `next-firebase-bear-assistant` Next.js starter, we accelerate backend development—handling user/device management, scheduled notifications, text summarization, and an optional admin dashboard—so the iOS team can focus on the SwiftUI frontend experience. Success will be measured by reliable notification delivery, sub-second summary responses, and easy backend monitoring.

## 2. In-Scope vs. Out-of-Scope

### In-Scope (MVP)
- Device token registration API (`POST /api/device/register`) with Firestore storage.
- Scheduled notification endpoint (`POST /api/cron/send-notifications`) that:  
  • Queries Firestore for devices whose local time is between 9 AM–11 PM.  
  • Builds payloads including `bear_animation_url`.  
  • Sends via Firebase Cloud Messaging (FCM) with APNs credentials.
- Share extension summarization endpoint (`POST /api/summarize`) using OpenAI API to return key points.
- Basic Clerk-protected admin dashboard (web UI) for:  
  • Viewing user list and device tokens.  
  • Manually triggering a notification job.  
- Environment configuration via `.env` for Firebase, OpenAI, Clerk, and APNs.
- Vercel Cron (or equivalent) to call the notification endpoint hourly.

### Out-of-Scope (Phase 2+)
- Multi-platform support (Android or web client app).
- Advanced user preferences (e.g., custom notification times or themes).
- Rich analytics or A/B testing of notification content.
- Machine-learning model fine-tuning or on-device AI.
- Complex timezone detection beyond user-provided offset.
- Automated end-to-end testing or full CI/CD pipelines.

## 3. User Flow

When a new user installs and opens the Cute Bear Assistant, the app requests push-notification permission and fetches an APNs device token. It calls `POST /api/device/register` (with an auth token or device identifier) to store the token and local timezone offset in Firestore. The user sees a welcome screen but otherwise interacts primarily through notifications and the share extension.

From then on, a backend scheduler (via Vercel Cron) triggers `POST /api/cron/send-notifications` every hour. This endpoint filters devices whose local time falls within 9 AM–11 PM, randomizes the delivery time within that window, builds a notification payload (including the bear animation URL), and pushes through FCM/APNs. Separately, when a user highlights text or a link and selects the “Curtain” share extension, the extension sends `POST /api/summarize` with the content. The backend calls OpenAI, formats the key points, and returns JSON for the extension to display in a native UI.

## 4. Core Features

- **Device Registration**: Secure endpoint to save APNs token and timezone offset in Firestore.  
- **Scheduled Notifications**: Cron-triggered serverless function that queries Firestore, filters by local hour, randomizes send time, and invokes FCM/APNs.  
- **AI Summarization**: Endpoint that accepts text/URL, forwards to OpenAI API, and returns a list of concise key points.  
- **Admin Dashboard**: Minimal web UI with React, Clerk auth, and Firestore queries to view users, tokens, and manually run notification jobs.  
- **Environment Management**: Central `.env` file covering all secrets (Firebase, OpenAI, Clerk, APNs).  
- **Authentication & Validation**: Clerk middleware for protected routes; Zod schemas for request/response checks.

## 5. Tech Stack & Tools

- **Backend Framework**: Next.js 14 (App Router, TypeScript) with API Routes.  
- **Database**: Firebase Firestore for user/device storage.  
- **Authentication**: Clerk (secure API endpoints, optional dashboard login).  
- **AI Model**: OpenAI API (GPT-4 or GPT-3.5) via `utils/ai/openai.ts`.  
- **Push Notifications**: Firebase Cloud Messaging + APNs keys.  
- **Scheduler**: Vercel Cron Jobs or GitHub Actions scheduled workflow.  
- **Admin UI**: React (Tailwind CSS, shadcn/ui, React Hook Form, TanStack Query).  
- **Validation**: Zod for schema validation.  
- **IDE/Plugins**: VS Code with TypeScript support; optional AI-assisted coding via Cursor or Windsurf.

## 6. Non-Functional Requirements

- **Performance**:  
  • Summarization endpoint latency < 1s (excluding OpenAI network time).  
  • Device registration and notification queries < 300 ms.  
- **Scalability**: Serverless endpoints that auto-scale on Vercel.  
- **Security**:  
  • All secrets in environment variables.  
  • Clerk auth for protected routes.  
  • Zod validation on all incoming data.  
- **Reliability**:  
  • 95%+ delivery success for push notifications.  
  • Graceful error handling with retries on FCM/OpenAI failures.  
- **Usability**: Simple JSON responses; clear error messages for the share extension.

## 7. Constraints & Assumptions

- **APNs & FCM Setup**: Assumes valid Apple Developer APNs credentials and Firebase project.  
- **Timezone Handling**: User provides UTC offset on registration; backend uses this for scheduling.  
- **OpenAI Rate Limits**: Must handle 429 errors; plan for exponential backoff.  
- **Deployment**: Hosted on Vercel or a similar serverless platform.  
- **Device Identifiers**: Unique IDs from the client ensure one-to-many mapping of user to tokens.

## 8. Known Issues & Potential Pitfalls

- **Time-Zone Complexity**: Relying on UTC offset may misalign after DST changes.  
  • Mitigation: Prompt clients to refresh offset periodically or store IANA timezone strings.  
- **API Rate Limits**: OpenAI and Firebase have request quotas.  
  • Mitigation: Implement retry logic and consider caching recent summaries.  
- **Cron Granularity**: Vercel Cron runs hourly—randomizing within hour is coarse.  
  • Mitigation: Schedule more frequent (e.g., every 15 min) or integrate a dedicated scheduler.  
- **Notification Delivery**: APNs payload size and device offline scenarios.  
  • Mitigation: Keep payload minimal; handle expired tokens by cleaning up Firestore.  
- **Secret Leakage**: Missing or misconfigured environment variables lead to silent failures.  
  • Mitigation: Validate presence of required env vars at startup and refuse to run if missing.

---

This PRD captures all the core backend requirements, user journeys, and technical constraints for the Cute Bear Assistant MVP. It serves as the definitive reference for generating detailed technical documents and implementing the serverless infrastructure without ambiguity.