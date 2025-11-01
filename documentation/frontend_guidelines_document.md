# Frontend Guidelines Document

Welcome to the **Cute Bear Assistant** admin dashboard frontend guidelines. This document explains how the frontend is built, why certain tools and patterns are used, and how we ensure a consistent, maintainable, and high-quality experience. Anyone can follow these guidelines—no deep technical background required.

## 1. Frontend Architecture

### Overview
- **Framework**: Next.js 14 (App Router) with TypeScript. Next.js handles server-side rendering (SSR) and API routes, giving us a unified codebase for both pages and backend endpoints.  
- **UI Library**: shadcn/ui (built on React) for pre-styled components, accelerated by Tailwind CSS for utility-first styling.
- **State & Data**: TanStack React Query for server state (API data) and React Hook Form with Zod for form state and validation.

### Scalability, Maintainability & Performance
- **Scalability**: Next.js serverless architecture (Vercel) auto-scales with demand. Co-located API routes (`app/api/`) keep frontend and backend logic together.  
- **Maintainability**: Clear separation of concerns in directories:  
  • `app/` – page layouts & routes  
  • `components/ui/` – reusable UI elements  
  • `lib/` – Firebase helpers  
  • `utils/` – AI and helper functions  
- **Performance**: Automatic code splitting by route, image optimization, and Tailwind’s purge feature remove unused CSS.

## 2. Design Principles

### Usability
- Clear navigation: left sidebar or top nav, consistent across pages.  
- Simple forms: inline validation, clear labels, and error messages.

### Accessibility
- Follow WCAG 2.1 guidelines: semantic HTML, ARIA attributes, keyboard focus states.  
- Color contrast must meet AA standards.

### Responsiveness
- Mobile-first breakpoints: ensure the admin panel works on tablets and small screens.  
- Flexible layouts: use CSS grid and flexbox via Tailwind utility classes.

## 3. Styling and Theming

### Styling Approach
- **Tailwind CSS**: utility-first, configured in `tailwind.config.js`.  
- **No additional preprocessors**—all styles use Tailwind classes.  
- **Component styling**: use `className` and, when needed, Tailwind’s `@apply` in global CSS for shared patterns.

### Theming
- Defined in `tailwind.config.js` under the `theme.extend` section.  
- **Light and Dark Mode** support via the `media` strategy or a toggle in the layout.

### Visual Style
- **Flat design** with **subtle glassmorphism** on cards (semi-transparent backgrounds with soft blur).  
- **Modern look** with ample white space, rounded corners, and smooth transitions.

### Color Palette
| Role          | Color HEX   | Tailwind Key    |
|---------------|-------------|-----------------|
| Primary       | #FFC107     | `amber-400`     |
| Secondary     | #795548     | `brown-600`     |
| Accent        | #4CAF50     | `green-500`     |
| Neutral Light | #F5F5F5     | `gray-100`      |
| Neutral Dark  | #212121     | `gray-900`      |

### Typography
- **Font Family**: Inter (imported from Google Fonts).  
- **Headings**: semi-bold, scalable sizes.  
- **Body text**: regular weight, comfortable line height (1.5).

## 4. Component Structure

### Organization
- `components/ui/` folder holds atomic components (buttons, inputs, cards).  
- `components/layout/` for higher-level pieces (sidebar, header, footer).
- Co-located styles if a component needs custom CSS in `components/[component]/[component].module.css`.

### Reusability & Naming
- Follow **PascalCase** for filenames and component names (e.g., `NotificationCard.tsx`).  
- File structure mirrors UI hierarchy.  
- Export a single default component per file.

### Benefits
- Encourages reuse across pages, reducing duplication.  
- Easier testing and updates when design or behavior changes.

## 5. State Management

### Server State (Data from APIs)
- **TanStack React Query**: handles data fetching, caching, and background updates.  
- Queries live in a `hooks/` folder (e.g., `useUsers.ts`, `useDeviceTokens.ts`).

### Local/Form State
- **React Hook Form**: manages form values and submission.  
- **Zod**: schema validation, integrated into React Hook Form for type-safe forms.

### Shared UI State
- **Context API** (if needed) for lightweight global state (e.g., theme toggle).

## 6. Routing and Navigation

### Routing
- **Next.js App Router**: file-based routing in `app/`.  
- Nested folders create nested routes (e.g., `app/users/page.tsx` for `/users`).
- Dynamic segments: `[id]` for user detail pages (`app/users/[id]/page.tsx`).

### Navigation
- A persistent layout at `app/layout.tsx` wraps all pages with header/sidebar.  
- Links use Next.js’s `Link` component for client-side transitions.

## 7. Performance Optimization

- **Code Splitting**: automatic per-page, plus optional `dynamic()` for large components.  
- **Lazy Loading**: React’s `lazy` and `Suspense` for non-critical components (charts, modals).  
- **Image Optimization**: Next.js `next/image` for responsive, optimized images.  
- **Tailwind Purge**: removes unused classes in production builds.  
- **Pre-fetching**: Next.js prefetches linked pages when links scroll into view.

## 8. Testing and Quality Assurance

### Unit Tests
- **Jest** with **React Testing Library**: test individual components and hooks.  
- Snapshot tests for stable UI components.

### Integration Tests
- Combine multiple components or pages.  
- Mock API calls with MSW (Mock Service Worker).

### End-to-End (E2E) Tests
- **Cypress**: simulate user flows (login, register device, view summaries).  
- Run on CI (GitHub Actions) against a test deployment.

### Linting & Formatting
- **ESLint** with Next.js and Tailwind plugins.  
- **Prettier** for consistent code style.
- **Husky** + **lint-staged** to run checks before each commit.

## 9. Conclusion and Overall Frontend Summary

The Cute Bear Assistant admin frontend combines the power of Next.js 14, TypeScript, Tailwind CSS, and shadcn/ui to deliver a scalable, maintainable dashboard. We emphasize usability, accessibility, and performance at every step. Component-based design, robust state management, and clear styling conventions ensure a smooth developer experience and a consistent look and feel.

Unique to our setup is the tight integration between serverless API routes and the admin UI—allowing the same codebase to power both data services and the dashboard. By following these guidelines, you’ll be able to extend, test, and maintain the frontend with confidence, knowing it aligns with the project’s goals and user needs.

Happy coding! 🐻✨