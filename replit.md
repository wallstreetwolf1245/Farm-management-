# FarmFlow - Farm Management Application

## Overview

FarmFlow is a comprehensive farm management web application designed to help farmers track and manage all aspects of their agricultural operations. The application provides modules for crop management, livestock tracking, task scheduling, inventory control, financial record-keeping, and field management. Built with a focus on mobile-first usability, the app enables farmers to access critical data and perform management tasks from anywhere, including in the field.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR and optimized production builds
- Wouter for lightweight client-side routing (file-based route definitions in `client/src/App.tsx`)

**UI Component System**
- Shadcn UI component library (New York style variant) built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Design follows Material Design principles optimized for productivity apps
- Mobile-first responsive design with breakpoint at 768px
- Custom theming system supporting light/dark modes with farm-themed color palette (earthy greens and warm tones)

**State Management & Data Fetching**
- TanStack React Query (v5) for server state management, caching, and data synchronization
- Custom query client configuration in `client/src/lib/queryClient.ts` with infinite stale time
- React Hook Form with Zod resolvers for form state and validation
- Local component state using React hooks for UI-only concerns

**Design System Implementation**
- Typography: Inter font family from Google Fonts
- Spacing: Consistent 4px-based spacing scale (4, 8, 12, 16, 24, 32, 48)
- Color system: HSL-based CSS custom properties for theme flexibility
- Component elevation system using subtle shadows and opacity-based overlays
- Icon system: Lucide React for consistent iconography

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for REST API endpoints
- HTTP server creation using Node's native `http` module
- Middleware stack: JSON body parsing, URL encoding, raw body capture for webhooks
- Custom logging middleware tracking request duration and response status

**API Design**
- RESTful endpoint structure under `/api` prefix
- Resource-based routing for CRUD operations (crops, livestock, tasks, inventory, finances, fields)
- Centralized route registration in `server/routes.ts`
- Consistent error handling with appropriate HTTP status codes
- Dashboard aggregation endpoint (`/api/stats`) for overview metrics

**Storage Layer Abstraction**
- Storage interface pattern (`IStorage`) in `server/storage.ts` defining data access contracts
- Enables switching between in-memory, file-based, or database implementations without changing business logic
- Type-safe operations using shared schema types from `@shared/schema`
- Promises-based async API for all data operations

### Data Storage Solutions

**Database Technology**
- PostgreSQL as the primary relational database
- Neon Database serverless driver (`@neondatabase/serverless`) for connection pooling and edge compatibility
- Database connection configured via `DATABASE_URL` environment variable

**ORM & Schema Management**
- Drizzle ORM for type-safe database queries and migrations
- Schema definitions in TypeScript (`shared/schema.ts`) as single source of truth
- Drizzle Kit for migration generation and database introspection
- Zod integration via `drizzle-zod` for runtime validation matching database schema

**Data Models**
- **Crops**: Name, variety, field association, planting/harvest dates, growth stage tracking, notes
- **Livestock**: Name, type/breed, birth date, health status, tag numbers, notes
- **Tasks**: Title, description, due dates, priority levels, category, status, assignable to crops/livestock
- **Inventory**: Items categorized by type (seeds, feed, equipment, supplies), quantity tracking, unit management, low stock alerts
- **Finances**: Income/expense records with amounts, categories, dates, descriptions
- **Fields**: Name, size with units (acres/hectares/sqft), soil type, crop association, notes
- **Activities**: Audit trail of system activities with timestamps and descriptions
- **Dashboard Stats**: Aggregated metrics for overview displays

### External Dependencies

**UI Component Libraries**
- Radix UI primitives (v1.x): Accessible, unstyled component primitives for dialogs, dropdowns, popovers, tooltips, and form controls
- Recharts: Charting library for financial data visualization
- Embla Carousel: Touch-friendly carousel component
- CMDK: Command palette component
- React Day Picker: Calendar and date selection

**Form & Validation**
- React Hook Form (v7): Performant form state management with minimal re-renders
- Zod (v3): Schema validation library for runtime type checking
- @hookform/resolvers: Integration bridge between React Hook Form and Zod
- zod-validation-error: Human-readable error message formatting

**Styling & Design**
- Tailwind CSS (v3): Utility-first CSS framework
- class-variance-authority: Type-safe variant API for component styling
- clsx & tailwind-merge: Conditional class name utilities
- PostCSS & Autoprefixer: CSS processing pipeline

**Date & Time**
- date-fns (v3): Modern date utility library for formatting and manipulation

**Database & Backend**
- @neondatabase/serverless: PostgreSQL driver optimized for serverless environments
- drizzle-orm: Type-safe ORM with SQL-like query builder
- connect-pg-simple: PostgreSQL session store for Express (for future authentication)

**Development Tools**
- Vite plugins for Replit integration (@replit/vite-plugin-runtime-error-modal, cartographer, dev-banner)
- TSX for TypeScript execution in development
- ESBuild for server bundling with selective dependency bundling
- TypeScript with strict mode and ES modules

**Build & Deployment Strategy**
- Client bundle: Vite production build to `dist/public`
- Server bundle: ESBuild to single CJS file with bundled allowlisted dependencies
- Allowlisted server dependencies for reduced syscalls and faster cold starts
- Static file serving in production with SPA fallback routing