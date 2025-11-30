# GHX Gaming - Esports Tournament Platform

## Overview

GHX Gaming is a mobile-first esports tournament platform designed for the Kenyan market. The platform enables gamers to compete in tournaments for games like PUBG Mobile, FIFA, COD Mobile, and Free Fire, with entry fees paid via M-Pesa and cash prizes distributed to winners. The system features a manual payment verification workflow where users submit M-Pesa payment screenshots that are reviewed by administrators before tournament registration is approved.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React with TypeScript for type safety
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching
- React Hook Form with Zod for form validation
- Shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens

**Design System:**
- Dark-theme-first approach inspired by gaming platforms (Twitch, Discord, ESL Gaming)
- Custom color palette: Primary Purple (#6C5CE7), Cyan Accent (#00E6FF), Dark Base (#0A0A0F)
- Typography: Inter for body/UI, Poppins for headings
- Mobile-first responsive design with Tailwind spacing units

**State Management:**
- Authentication context provider for user session management
- localStorage for persisting user data and session tokens
- React Query for server data caching with automatic refetching
- Form state managed locally with React Hook Form

### Backend Architecture

**Technology Stack:**
- Express.js server with TypeScript
- HTTP server (no WebSocket implementation currently)
- In-memory storage layer (no database currently connected)
- RESTful API endpoints for all operations

**Storage Interface:**
- Abstract IStorage interface defines all data operations
- Current implementation uses in-memory data structures
- Designed to be replaced with database implementation (Drizzle ORM + PostgreSQL prepared)
- Supports users, tournaments, registrations, payments, matches, marketplace listings, support tickets, notifications, and winners

**API Structure:**
- `/api/auth/*` - Authentication (register, login)
- `/api/tournaments/*` - Tournament management
- `/api/registrations/*` - Tournament registrations
- `/api/payments/*` - Payment submissions and verification
- `/api/marketplace/*` - Marketplace listings
- `/api/support/*` - Support ticket system
- `/api/leaderboard/*` - Leaderboard and winners

**Authentication:**
- Simple phone number + password authentication
- User ID stored in localStorage and sent via `x-user-id` header
- No session management or JWT tokens currently implemented
- Role-based access (user/admin) stored in user object

### Data Storage

**Database Preparation:**
- Drizzle ORM configured for PostgreSQL
- Schema defined in `/shared/schema.ts` with tables for:
  - Users (phone-based auth, gaming IDs, wallet balances)
  - Tournaments (games, entry fees, prize pools, formats)
  - Registrations (tournament entries, payment status)
  - Payments (M-Pesa verification, screenshot storage)
  - Matches (tournament brackets)
  - Marketplace listings (in-game items/accounts)
  - Support tickets
  - Notifications
  - Winners
- Zod schemas for runtime validation
- Database not currently connected; in-memory storage used as placeholder

**Key Design Decisions:**
- Phone number as primary identifier (Kenyan market requirement)
- Status-driven workflows (pending_payment → payment_submitted → verified)
- Soft relationships between tables via IDs
- Wallet system for pending winnings and total earnings

### External Dependencies

**Payment Processing:**
- M-Pesa integration planned but not implemented
- Manual payment verification workflow:
  1. User submits M-Pesa transaction code and screenshot
  2. Admin reviews payment proof
  3. Admin approves/rejects registration
- Payment screenshots stored (storage location TBD)

**Third-Party Services:**
- WhatsApp integration for tournament group coordination (links stored in tournament data)
- Email notifications planned (Nodemailer in dependencies)
- No external APIs currently integrated
- Font assets from Google Fonts (Inter, Poppins)

**Development Tools:**
- Replit-specific plugins for development environment
- ESBuild for server bundling in production
- Source mapping for debugging

**Key Architectural Patterns:**
- Separation of client/server code with shared schema types
- Query invalidation pattern for real-time data updates
- Toast notifications for user feedback
- Modal-based workflows for complex interactions (payment submission)
- Route-based code splitting

**Deployment Strategy:**
- Single build process compiles both frontend and backend
- Frontend built with Vite to `dist/public`
- Backend bundled with ESBuild to `dist/index.cjs`
- Static file serving for production builds
- Vite dev server with HMR for development