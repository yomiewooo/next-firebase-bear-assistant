# Backend Structure Document for "Cute Bear Assistant" MVP

This document outlines the backend setup for the "Cute Bear Assistant" iOS app. It covers architecture, database, APIs, hosting, infrastructure, security, monitoring, and maintenance in clear, everyday language.

## 1. Backend Architecture

**Overview**
- We’re using Next.js 14 with the App Router to build a serverless backend. Each API route is a small function that runs in the cloud when your mobile app calls it.
- Code is organized into folders by responsibility:
  - `app/api/` for endpoint code
  - `lib/` for database connections and queries
  - `utils/` for helper functions like AI integration
  - (Optional) `components/` and `app/(pages)` for a simple admin dashboard

**Key Design Patterns**
- **Modular Services**: Business logic is grouped into service files (e.g., notifications, users) so it’s easy to find and update.
- **Type Safety & Validation**: We use TypeScript for clear contracts between functions and Zod for runtime input checks.
- **Serverless Functions**: Each endpoint scales automatically—if 1 user or 1,000 users call it, the cloud handles capacity.

**How It Supports Scalability, Maintainability, Performance**
- **Scalability**: Next.js API routes on Vercel auto-scale. Firestore is a managed NoSQL database that handles sharding under the hood.
- **Maintainability**: Clear folder structure and separation of concerns mean new developers can onboard quickly.
- **Performance**: Serverless cold starts on Vercel are minimal. Firestore delivers low-latency reads and writes globally.

## 2. Database Management

**Technology**
- Type: NoSQL document store
- System: **Firebase Firestore**

**Data Organization**
- Collections hold documents that map to entities (e.g., users).
- Flexible schema: you can add new fields (like notification preferences) without downtime.

**Data Practices**
- Use Firestore indexes for fast queries (e.g., finding users by timezone).
- Store timestamps (e.g., when a token was registered) in standardized format.
- Use batched writes when updating multiple documents.

## 3. Database Schema (Human-Readable)

**Collection: `users`**
- **Document ID**: user’s unique UID from Clerk or Firebase Auth
- **Fields**:
  - `email`: user’s email address
  - `displayName`: optional name or nickname
  - `deviceTokens`: an array of token objects
    - Each token object:
      - `token`: the APNs token string
      - `addedAt`: timestamp when registered
      - `platform`: e.g., "iOS"
  - `timezone`: string in IANA format (e.g., "America/Los_Angeles")
  - `activeHours`: object with `start` and `end` hours in user’s local time (e.g., 9 and 23)
  - `createdAt` and `updatedAt`: timestamps

**Collection: `notificationsLog` (optional)**
- Tracks each sent notification for auditing or debugging
- Fields:
  - `userId`: reference to `users` document
  - `sentAt`: timestamp
  - `animationUrl`: URL of the bear animation used
  - `payload`: raw notification payload

## 4. API Design and Endpoints

We follow a RESTful style using Next.js API Routes under `app/api/`:

- **POST /api/device/register**
  - Purpose: Save or update a user’s APNs device token.
  - Body: `{ userId, token, platform }`
  - Returns: success message or error

- **POST /api/summarize**
  - Purpose: Accept text from the iOS share extension, summarize via OpenAI, and return results.
  - Body: `{ userId, text }`
  - Returns: `{ summary: string[], tokenUsage: number }`

- **POST /api/notifications/send**
  - Purpose: Trigger sending push notifications to all active users within their allowed hours.
  - Protected by a secret key or Clerk middleware.
  - Body: none (it reads from the database)
  - Returns: report of how many notifications were queued or sent

- **GET /api/users/[userId]** (optional for admin)
  - Purpose: Retrieve user’s profile and tokens for management

## 5. Hosting Solutions

- **Vercel**
  - Hosts Next.js serverless functions and optional admin UI
  - Benefits: automatic scaling, global edge network, zero-configuration deployments

- **Firebase**
  - Firestore for data storage
  - Firebase Cloud Messaging (FCM) to deliver push notifications via APNs

- **Static Assets & Animations**
  - Store bear animation files in a Cloud Storage bucket backed by a CDN for fast global delivery

## 6. Infrastructure Components

- **Load Balancer & CDN**
  - Vercel’s edge network balances API calls across regions
  - Static files served from a global CDN

- **Caching**
  - API responses can use HTTP caching headers when appropriate
  - Firestore SDK leverages in-memory caching for repeated reads

- **Scheduler**
  - Use Vercel Cron Jobs or an external service (GitHub Actions, EasyCron) to call `/api/notifications/send` hourly
  - Logic inside the endpoint randomizes delivery times between 9 AM and 11 PM per user timezone

- **Push Delivery**
  - Next.js function aggregates tokens and calls FCM to fan-out notifications to APNs

## 7. Security Measures

- **Authentication & Authorization**
  - Clerk secures user identities and can protect any API route
  - Cron endpoint requires a secret or service token

- **Input Validation**
  - Zod schemas on each route ensure request bodies match expected shapes

- **Data Encryption**
  - All traffic over HTTPS
  - Firestore encrypts data at rest by default

- **Environment Variables**
  - Keys for Firebase, OpenAI, Clerk stored in `.env` files and Vercel project settings

- **Rate Limiting (optional)**
  - Can add middleware to limit abusive calls to summary or device registration endpoints

## 8. Monitoring and Maintenance

- **Logging & Alerts**
  - Vercel provides function logs and basic metrics
  - Firebase console tracks Firestore usage and FCM delivery stats
  - Optionally integrate Sentry for error tracking

- **Performance Monitoring**
  - Use Vercel Analytics to see request latencies
  - Monitor Firestore read/write times in Firebase console

- **Maintenance Strategy**
  - CI/CD: GitHub Actions run tests and lint on each pull request
  - Scheduled dependency updates via Dependabot or Renovate
  - Backup exports of Firestore data on a regular schedule

## 9. Conclusion and Overall Backend Summary

The "Cute Bear Assistant" backend is a lean, serverless setup built on Next.js, Firebase, and OpenAI. It:  
- Seamlessly handles user authentication and device token management  
- Stores data in Firestore’s flexible, real-time database  
- Offers clear, well-typed API endpoints for registration, summarization, and notification sending  
- Uses Vercel and Firebase services to provide global scalability, reliability, and cost effectiveness  

This structure meets your MVP’s needs while remaining easy to extend as the app grows. By using modular code, TypeScript safety, and managed cloud services, you can focus on enhancing the user experience rather than wrestling with infrastructure.