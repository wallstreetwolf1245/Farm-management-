# Farm Management App - Design Guidelines

## Design Approach
**System Selected:** Material Design-inspired approach
**Rationale:** Utility-focused productivity application requiring efficient data management, clear visual hierarchy, and mobile responsiveness for field use.

## Core Design Principles
1. **Information clarity over aesthetics** - Data must be immediately scannable
2. **Action-oriented** - Quick access to common farm tasks
3. **Mobile-first thinking** - Farmers work in fields with tablets/phones
4. **Consistent patterns** - Reduce cognitive load across modules

## Typography
- **Primary Font:** Inter (Google Fonts)
- **Hierarchy:**
  - Page titles: 32px, font-weight 700
  - Section headers: 24px, font-weight 600
  - Card titles: 18px, font-weight 600
  - Body text: 16px, font-weight 400
  - Labels/meta: 14px, font-weight 500
  - Captions: 12px, font-weight 400

## Layout System
**Spacing Units:** Consistent use of 4, 8, 12, 16, 24, 32, 48
- Component padding: p-4 to p-6
- Section spacing: mb-8 for cards, mb-12 for major sections
- Container max-width: 1400px (dashboard needs breathing room)

**Grid Structure:**
- Dashboard: 3-column grid on desktop (1 column mobile)
- Data tables: Full-width with horizontal scroll on mobile
- Forms: 2-column on desktop, 1-column mobile

## Component Library

### Navigation
- **Side Navigation (Desktop):** 240px fixed width, collapsible to icon-only (64px)
  - Icons with labels
  - Active state with subtle background highlight
  - Sections: Dashboard, Crops, Livestock, Tasks, Inventory, Finances, Fields
- **Top Bar:** 64px height with farm name/logo, search, notifications, profile
- **Mobile:** Bottom tab navigation with 5 primary sections

### Dashboard Cards
- Elevated cards with subtle shadow
- 8px border radius
- Padding: p-6
- Header with icon, title, and optional action button
- Metric cards: Large number (36px), label below, trend indicator

### Data Tables
- Zebra striping for row differentiation
- Sticky headers on scroll
- Row actions on hover (edit, delete icons)
- Sortable columns with arrow indicators
- Pagination: 10/25/50/100 items per page
- Mobile: Card-based view instead of table

### Forms
- **Input Fields:**
  - 48px height for text inputs
  - Label above field (14px, font-weight 500)
  - Border: 1px, 4px radius
  - Focus state: 2px border thickness
- **Buttons:**
  - Primary: 40px height, 12px padding horizontal, 6px radius
  - Secondary: outline variant
  - Icon buttons: 40px square for table actions
- **Select Dropdowns:** Match input height, chevron icon
- **Date Pickers:** Calendar overlay with range selection capability

### Calendar/Scheduler View
- Month/Week/Day view toggle
- Task blocks show crop/animal icon + brief description
- Color-coded by task type (planting, feeding, maintenance, harvest)
- Click to view details, drag to reschedule

### Status Indicators
- **Health Status (Livestock):** Green/Yellow/Red dot indicators
- **Growth Stages (Crops):** Progress bar with stage labels
- **Stock Levels (Inventory):** Badge with count, red highlight for low stock
- **Task Status:** Checkbox for completion, overdue in red text

### Modal Dialogs
- Overlay with 50% opacity backdrop
- Centered modal, max-width 600px
- Close X in top-right
- Action buttons in footer (Cancel left, Primary right)

## Specific Module Layouts

### Dashboard
- **Top Row:** 4 summary metric cards (Total Crops, Active Livestock, Pending Tasks, Monthly Revenue)
- **Middle:** Recent Activities list (left 2/3) + Upcoming Tasks widget (right 1/3)
- **Bottom:** Weather widget + Low Inventory alerts

### Crop Management
- **List View:** Table with columns: Crop Name, Field, Planted Date, Growth Stage, Expected Harvest, Actions
- **Detail View:** Split layout - left: crop info form, right: growth timeline visualization
- **Add Crop:** Modal with multi-step form (Crop Type → Location → Planting Details)

### Livestock Management
- **Card Grid:** Animal cards with photo placeholder, name, type, health status
- **Detail Panel:** Sliding panel from right with full animal record, health notes, breeding history

### Task Scheduler
- Full calendar view as primary interface
- Filter by task type, crop, or livestock
- Quick-add task button (floating action button, bottom-right)

### Inventory
- Categorized tabs: Seeds, Feed, Equipment, Supplies
- Table with: Item Name, Category, Quantity, Unit, Reorder Level, Last Updated
- Quick adjust quantity inline (+/- buttons)

### Financial Tracking
- Date range filter at top
- Summary cards: Total Income, Total Expenses, Net Profit
- Transaction table with category tags
- Simple bar chart for monthly comparison

### Field Management
- Visual grid representation of farm plots
- Each plot shows current crop + planting date
- Click plot to see rotation history
- Add/edit plots via drawing tool or form input

## Images
**No hero images needed** - This is a productivity application, not marketing.

**Functional Images:**
- Livestock photos in animal detail cards (user-uploaded, 200x200px placeholder)
- Crop type icons throughout (small SVG icons, 24x24px)
- Empty states: Friendly illustrations for "No tasks scheduled" etc.

## Accessibility
- Keyboard navigation for all interactive elements
- ARIA labels on icon-only buttons
- Focus indicators visible (2px outline)
- Form validation with clear error messages
- Sufficient contrast ratios (4.5:1 minimum)

## Animations
Minimal and purposeful only:
- Sidebar collapse/expand: 200ms ease
- Modal fade-in: 150ms
- Table row hover: instant background change
- Loading spinners for data fetch only