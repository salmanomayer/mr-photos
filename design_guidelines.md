# Design Guidelines: Intelligent Personal Photo Gallery System

## Design Approach

**Hybrid Strategy:**
- **Admin Panel:** Productivity-focused design inspired by Linear and Notion - clean, efficient, data-dense
- **Public Gallery:** Visual-first approach inspired by Unsplash and Google Photos - immersive photo browsing experience

## Core Design Elements

### Typography
- **Primary Font:** Inter or DM Sans (clean, modern sans-serif)
- **Headings:** 
  - H1: 2.5rem/3rem (semi-bold)
  - H2: 1.875rem/2.25rem (semi-bold)
  - H3: 1.5rem/1.875rem (medium)
- **Body:** 1rem (regular), 0.875rem for metadata/labels
- **UI Elements:** 0.875rem for buttons, 0.75rem for captions/tags

### Layout System
**Spacing:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Tight spacing (2-4) for grouped elements
- Medium spacing (6-8) for component internal padding
- Large spacing (12-24) for section separation

**Containers:**
- Admin panels: max-w-7xl
- Gallery: Full width with controlled grid gaps
- Detail modals: max-w-4xl

### Component Library

#### Admin Panel Components

**1. Sidebar Navigation**
- Fixed left sidebar (w-64)
- Icon + label menu items with p-4 spacing
- Active state with subtle background treatment

**2. Upload Zone**
- Large dropzone with dashed border
- Center-aligned upload icon and instructions
- File preview thumbnails in grid-cols-4 layout
- Progress bars showing upload/analysis status

**3. Image Grid Management**
- Grid-cols-4 lg:grid-cols-6 masonry-style layout
- Each card shows thumbnail, AI confidence badge, category pill
- Checkbox for multi-select (top-left overlay)
- Drag handles visible on hover

**4. Category Manager**
- Vertical list with drag handles
- Nested indentation (pl-8) for hierarchical categories
- Inline edit functionality
- Add/delete actions

**5. Metadata Panel**
- Right-side detail panel (w-80)
- Stacked sections: Image info, EXIF data, AI labels, GPS location
- Each section with p-4 spacing
- Labels displayed as pills with confidence scores

#### Public Gallery Components

**1. Gallery Grid**
- Masonry layout using grid-cols-2 md:grid-cols-3 lg:grid-cols-4
- Variable row heights based on image aspect ratios
- Minimal gaps (gap-2 md:gap-3) for photo-dense feel
- Hover: Subtle scale transform and overlay with image title

**2. Filter Bar**
- Sticky top bar with backdrop blur
- Horizontal scrolling category chips
- Dropdown filters for year, location
- Search input with icon (w-full md:w-96)

**3. Image Detail Modal**
- Full-screen dark overlay
- Central image (max-h-screen)
- Right metadata sidebar on desktop, bottom sheet on mobile
- Navigation arrows (absolute left/right positioning)
- Close button (top-right)

**4. Metadata Display Card**
- Clean white background with p-6
- Icon + text rows for date, location, camera info
- AI labels as small pill badges
- Map preview (h-48) if GPS available

**5. Search Results**
- Same masonry grid as main gallery
- Result count displayed prominently
- Applied filters shown as removable chips
- Empty state with illustration and helpful text

### Interaction Patterns

**Drag & Drop:**
- Clear drop zones with dashed borders
- Visual feedback: dragged item follows cursor with reduced opacity
- Valid drop targets highlight with border and background treatment
- Invalid targets show red border

**Image Selection:**
- Multi-select via checkboxes (appear on hover, always visible on mobile)
- Selected items show border and slight scale
- Bulk action bar slides up from bottom when items selected

**Loading States:**
- Skeleton screens for image grids (shimmer effect)
- Individual image placeholders with blur-up technique
- Batch processing: progress bar with image count

### Images

**Admin Panel:**
- No hero image needed - functional dashboard
- Empty state illustrations for empty categories/no uploads

**Public Gallery:**
- **Hero Section:** Featured image carousel or large hero image showcasing best photos
  - Full viewport height on desktop (h-screen), h-96 on mobile
  - Subtle gradient overlay for text readability
  - Centered title and category count
  - Blurred background for CTA buttons
- Category preview images in filter chips
- Map thumbnails for location-tagged photos

### Responsive Behavior

**Mobile (<768px):**
- Single column admin sidebar collapses to hamburger menu
- Gallery: grid-cols-2
- Metadata panel becomes bottom sheet
- Filters in collapsible drawer

**Tablet (768-1024px):**
- Gallery: grid-cols-3
- Admin sidebar visible but narrow (w-20, icon-only)
- Side-by-side upload preview

**Desktop (>1024px):**
- Full admin layout with sidebar + main + detail panel
- Gallery: grid-cols-4
- Hover interactions fully active

### Special Considerations

**Performance Indicators:**
- AI analysis: Animated pulse on image cards being processed
- Confidence scores: Badge with green/yellow/red based on threshold
- Upload progress: Linear progress bar per image

**Accessibility:**
- Focus states with visible outline (ring-2)
- Keyboard navigation for image grid
- ARIA labels for drag-drop interactions
- Alt text required for all images

**Visual Hierarchy:**
- Images are always primary visual element
- Metadata secondary (muted text)
- Actions tertiary (appear on hover/interaction)
- Consistent depth through shadow-sm, shadow-md, shadow-lg