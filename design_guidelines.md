# Design Guidelines: Manual M-Pesa Hybrid Gaming Ecosystem

## Design Approach
**Reference-Based Approach**: Drawing inspiration from leading esports and gaming platforms (Twitch, Discord, Riot Games, ESL Gaming) with a mobile-first, dark theme execution. The platform balances competitive gaming aesthetics with operational clarity for payment verification and tournament management.

## Core Design Tokens

### Typography
- **Primary Font**: Inter (body, UI elements, forms)
- **Display Font**: Poppins (headlines, tournament titles, CTAs)
- **Hierarchy**:
  - Hero headlines: Poppins Bold, 48px desktop / 32px mobile
  - Section titles: Poppins SemiBold, 32px desktop / 24px mobile
  - Body text: Inter Regular, 16px
  - UI labels: Inter Medium, 14px
  - Small text/metadata: Inter Regular, 12px

### Layout System
**Tailwind Spacing Units**: Consistent use of 2, 4, 8, 12, 16 units
- Component padding: `p-4` (mobile), `p-8` (desktop)
- Section spacing: `py-12` (mobile), `py-20` (desktop)
- Card gaps: `gap-4`
- Button padding: `px-8 py-3` (large CTAs), `px-4 py-2` (secondary)

### Color Implementation
- **Primary Purple**: #6C5CE7 (CTAs, active states, tournament cards)
- **Cyan Accent**: #00E6FF (highlights, live indicators, success states)
- **Dark Base**: #0A0A0F (backgrounds)
- **Alert Red**: #FF2E63 (pending, warnings, live indicators)
- **Neutral**: #D9D9D9 (text, dividers)

## Component Library

### Navigation
- Fixed dark header with logo, main nav, user avatar + wallet balance
- Mobile: Full-screen slide-in menu with tournament quick-access

### Tournament Cards
- Dark card with gradient border (purple to cyan on hover)
- Game thumbnail, title, entry fee badge, prize pool, spots counter
- Grid: 1 column mobile, 2-3 desktop, subtle glow on active tournaments

### Payment Verification UI
- Upload zone with dashed purple border, clear instructions
- Status indicators: Pending (red pulse), Approved (cyan checkmark), Rejected (red with tooltip)
- Screenshot preview modal with zoom, verification checklist sidebar

### Admin Panel
- Two-column layout: sidebar navigation + main content
- Verification cards with thumbnail, user info, approve/reject buttons
- Striped tables with sortable headers

### Forms & Inputs
- Dark background with purple/cyan borders
- 44px minimum touch targets
- Focus state with cyan glow

### CTAs & Buttons
- Primary: Purple gradient with cyan glow on hover
- Secondary: Transparent with purple border
- Image overlay: Blurred dark background (`backdrop-blur-md bg-black/40`)

### Marketplace & Dashboard
- Product cards: Image top (3:2), title, cyan price, WhatsApp contact button
- Wallet widget, timeline-style registration status, notification cards

## Page-Specific Layouts

### Home Page
- **Hero**: Full-viewport esports action background (70% dark overlay), centered headline "Compete. Win. Dominate.", dual CTAs, live counter
- Upcoming tournaments: Horizontal scroll (mobile), 3-column grid (desktop)
- Recent winners: Podium-style with avatars, cyan prize amounts
- How It Works: 3-step cards with payment flow visualization

### Tournament Detail
- Game banner with title overlay, entry fee + prize badges, countdown
- Two-column (desktop): Info/rules left, sticky registration card right
- Mobile: Stacked with fixed bottom CTA bar
- Bracket display: Iframe embed or custom visualization

### Payment Submission
- Modal with step-by-step M-Pesa instructions, highlighted Paybill details
- Upload zone, confirmation code input, submit button
- Success: Animated checkmark, verification progress message

### Admin Verification
- Queue view: Card grid with filters
- Detail: Split screen - screenshot viewer with zoom, verification form
- Bulk actions with confirmation modal

## Images
- **Hero**: High-energy esports scene with purple/cyan color grading
- **Tournament Banners**: Game-specific imagery (PUBG, FIFA, COD, etc.)
- **Marketplace**: User-uploaded screenshots, product images
- **Avatars**: Circular with border

## Mobile-First
- Bottom navigation for key actions
- Swipeable tournament cards
- Sticky payment CTA
- Touch-optimized full-screen modals
- Lazy loading for marketplace

## Animations
Minimal performance-focused: card hover lifts, status pulse, smooth modal transitions, live tournament badge pulse