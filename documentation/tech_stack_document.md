# Tech Stack Document

This document explains the technology choices behind the Cute Bear Assistant mobile app MVP. It’s written in everyday language so anyone can understand why each tool or service was picked and how they fit together.

## 1. Frontend Technologies
Even though our primary focus is the iOS app, we’ve included a simple web-based admin interface. These frontend tools make it easy to build and style that dashboard:

- React & Next.js 14 (App Router)
  - Lets us create interactive pages and serverless API routes in the same project.
  - Provides fast page loads and built-in TypeScript support.

- Tailwind CSS & shadcn/ui
  - A utility-first CSS framework (Tailwind) for quick, consistent styling.
  - Pre-built, accessible UI components (shadcn/ui) so we don’t have to start from scratch.

- TanStack React Query
  - Manages data fetching and caching, making our admin dashboard feel snappy.

- React Hook Form & Zod
  - Helps build forms quickly and validates inputs automatically with clear error messages.

- TypeScript
  - Adds strong typing to catch mistakes early and document component interfaces.

These tools combine to give us a small, maintainable admin UI for tasks like viewing users, testing notifications, or manually summarizing text.

## 2. Backend Technologies
Our server-side work powers the iOS app’s core features. Here’s what we use:

- Next.js API Routes
  - Serverless functions built into Next.js, hosted on Vercel.
  - We define endpoints under `app/api/` for things like registering device tokens or summarizing text.

- Firebase Firestore
  - A real-time NoSQL database for storing user profiles, APNs device tokens, and custom preferences (e.g., active hours, time zones).
  - Scales automatically as we add more users.

- Clerk
  - Manages user identities and secures our API endpoints with minimal setup.

- OpenAI API (via `utils/ai/openai.ts`)
  - Handles text summarization for the “Curtain” Share Extension feature.
  - Pre-configured SDK makes it easy to send text and receive concise summaries.

- Firebase Cloud Messaging (FCM)
  - Sends push notifications to iOS devices via Apple’s APNs.
  - We construct payloads (including `bear_animation_url`) on the server and let FCM deliver them.

- TypeScript & Zod
  - Ensures request and response data match our expectations.
  - Validates incoming data from the mobile app before processing.

Together, these backend pieces handle data storage, user authentication, AI-powered summarization, and push notifications in a secure and scalable way.

## 3. Infrastructure and Deployment
We’ve chosen services that simplify deployment, versioning, and scaling:

- Vercel
  - Hosts the Next.js app (both frontend and API routes) in a serverless environment.
  - Automatically scales up when traffic grows.

- Git & GitHub
  - Version control and collaboration platform for tracking changes and code reviews.

- CI/CD Pipelines
  - Vercel’s built-in workflow automatically deploys changes on every push to the main branch.
  - (Optional) GitHub Actions can run tests, lint code, or trigger scheduled tasks.

- Scheduled Jobs
  - Vercel Cron Jobs or GitHub Actions scheduler to call a secure `/api/cron/send-notifications` endpoint.
  - This endpoint runs hourly, filters users by their local time (9 AM–11 PM), and sends randomized notifications.

- Environment Variables (`.env` files)
  - Store Firebase credentials, Clerk keys, OpenAI API key, and APNs/FCM credentials outside of source code.

These choices give us reliable deployments, automatic scaling, and an easy way to manage scheduled tasks.

## 4. Third-Party Integrations
We rely on external services to speed up development and deliver key features:

- Firebase (Firestore & FCM)
  - Data storage and real-time updates.
  - Push notification delivery to mobile devices.

- Clerk
  - User sign-in, authentication middleware, and API protection.

- OpenAI
  - AI-powered text summarization for our share extension feature.

- Apple Push Notification service (APNs)
  - Underlying service for delivering notifications to iOS devices (accessed via FCM).

By integrating these services, we don’t have to build complex systems from scratch.

## 5. Security and Performance Considerations
Keeping user data safe and the app fast are top priorities:

- Authentication & Authorization
  - Clerk enforces who can call our API routes.
  - We can attach API keys or JWT tokens to each request.

- Input Validation
  - Zod schemas verify incoming payloads, preventing malformed or malicious data.

- Data Protection
  - Environment variables keep sensitive keys out of version control.
  - Firestore rules can restrict who reads or writes data.

- Performance
  - Serverless functions spin up on demand, minimizing cold-start times on Vercel.
  - React Query caches data in the admin UI to avoid repeated network calls.

- Scalability
  - Firestore and Vercel both auto-scale as our user base grows.

These measures ensure a smooth user experience and robust security as the app grows.

## 6. Conclusion and Overall Tech Stack Summary
In building the Cute Bear Assistant MVP, we’ve chosen a cohesive set of technologies that:

- Provide a **serverless, scalable backend** with Next.js API Routes and Vercel.
- Offer **real-time data storage** and **push notifications** via Firebase Firestore and FCM.
- Securely manage users using **Clerk**.
- Power AI features with the **OpenAI API**.
- Enable a **lean admin dashboard** using React, Tailwind CSS, and shadcn/ui.
- Maintain **type safety** and **data validation** throughout with TypeScript and Zod.

This combination lets us focus on our mobile app’s unique user experience while relying on proven, flexible services for backend, infrastructure, and AI. As we expand beyond the MVP, these tools will scale with us and make it easy to add new features or support more users.