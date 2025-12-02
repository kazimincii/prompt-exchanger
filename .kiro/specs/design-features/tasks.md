# Implementation Plan

## 1. Theme Token System

- [x] 1.1 Create CSS token variables
  - Create `frontend/src/styles/tokens.css`
  - Define color tokens (surface, text, accent, status)
  - Define typography tokens (font-family, sizes)
  - Define spacing tokens (4px base scale)
  - Define shadow and radius tokens
  - _Requirements: 5.3, 9.1, 9.3, 9.4_

- [ ]* 1.2 Write property tests for token usage
  - **Property 14: Button Token Colors**
  - **Property 15: Consistent Border Radius**
  - **Property 16: Shadow Token Usage**
  - **Validates: Requirements 9.1, 9.3, 9.4**

## 2. Typography System

- [x] 2.1 Configure fonts
  - Add Space Grotesk (display) font
  - Add Figtree (body) font
  - Add JetBrains Mono (code) font
  - Configure font loading optimization
  - _Requirements: 5.1, 5.2, 5.5_

- [x] 2.2 Implement fluid typography
  - Create typography utility classes
  - Implement clamp() for fluid scaling
  - Apply to all heading elements
  - _Requirements: 5.4_

- [ ]* 2.3 Write property tests for typography
  - **Property 7: Display Font Usage**
  - **Property 8: Body Font Usage**
  - **Property 9: CSS Variable Typography**
  - **Property 10: Fluid Typography**
  - **Property 11: Monospace Font Usage**
  - **Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5**

## 3. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 4. Animation System

- [x] 4.1 Create animation utilities
  - Create `frontend/src/lib/animations.ts`
  - Implement micro-bounce animation
  - Implement fade-in animation
  - Implement slide-up animation
  - Implement stagger utility
  - _Requirements: 4.1, 4.2, 4.3_

- [x] 4.2 Implement reduced motion support
  - Create useReducedMotion hook
  - Disable animations when prefers-reduced-motion
  - Provide static fallbacks
  - _Requirements: 4.4_

- [ ]* 4.3 Write property tests for animations
  - **Property 6: Reduced Motion Compliance**
  - **Validates: Requirements 4.4**

## 5. Responsive System

- [x] 5.1 Create responsive utilities
  - Create `frontend/src/lib/responsive.ts`
  - Define breakpoint constants
  - Implement useBreakpoint hook
  - Implement useIsMobile hook
  - _Requirements: 10.1, 10.3, 10.4_

- [x] 5.2 Implement mobile navigation
  - Create hamburger menu component
  - Create full-screen menu sheet
  - Create bottom tab bar
  - _Requirements: 10.1, 10.2, 10.3_

- [x] 5.3 Ensure touch target sizing
  - Audit all interactive elements
  - Ensure 44px minimum touch targets
  - _Requirements: 10.5_

- [ ]* 5.4 Write property tests for responsive
  - **Property 18: Mobile Hamburger Menu**
  - **Property 19: Mobile Tab Bar**
  - **Property 20: Mobile Panel Stacking**
  - **Property 21: Touch Target Size**
  - **Validates: Requirements 10.1, 10.3, 10.4, 10.5**

## 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 7. Hero Section

- [x] 7.1 Create hero component
  - Create `frontend/src/components/landing/Hero.tsx`
  - Implement typewriter effect for prompts
  - Add prominent "Generate" CTA button
  - Add navigation links
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 7.2 Create content sections
  - Create "How it works" 3-step diagram
  - Create example prompts section
  - Create features section with icons
  - _Requirements: 1.4, 1.5, 8.1, 8.2, 8.3_

## 8. Template Grid

- [x] 8.1 Create template card component
  - Create `frontend/src/components/templates/TemplateCard.tsx`
  - Implement hover preview (3 lines)
  - Add "Load in Builder" action
  - _Requirements: 2.2, 2.3_

- [x] 8.2 Create template grid
  - Create responsive grid layout
  - Implement skeleton loading
  - Ensure 6+ cards minimum
  - _Requirements: 2.1, 2.4, 2.5_

- [ ]* 8.3 Write property tests for template grid
  - **Property 1: Template Grid Minimum Count**
  - **Property 2: Responsive Grid Columns**
  - **Validates: Requirements 2.1, 2.5**

## 9. Live Preview Panel

- [x] 9.1 Create preview panel component
  - Create `frontend/src/components/builder/PreviewPanel.tsx`
  - Implement theme reflection
  - Implement background presets
  - Add download button
  - _Requirements: 3.1, 3.2, 3.3, 3.5_

- [x] 9.2 Implement real-time updates
  - Subscribe to prompt changes
  - Update preview within 100ms
  - _Requirements: 3.4_

- [ ]* 9.3 Write property tests for preview
  - **Property 3: Preview Theme Reflection**
  - **Property 4: Preview Background Update**
  - **Property 5: Preview Real-time Update**
  - **Validates: Requirements 3.2, 3.3, 3.4**

## 10. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 11. Explore Grid Redesign

- [x] 11.1 Create explore card component
  - Create `frontend/src/components/explore/ExploreCard.tsx`
  - Display image, title, metadata
  - Implement skeleton loading
  - _Requirements: 6.2, 6.3_

- [x] 11.2 Create explore grid
  - Implement 3-column responsive grid
  - Add filter functionality (no page reload)
  - Add empty state
  - _Requirements: 6.1, 6.4, 6.5_

- [ ]* 11.3 Write property tests for explore
  - **Property 12: Explore Grid Columns**
  - **Property 13: Card Content Completeness**
  - **Validates: Requirements 6.1, 6.3**

## 12. Onboarding Tour

- [x] 12.1 Create tour component
  - Create `frontend/src/components/onboarding/OnboardingTour.tsx`
  - Implement 4-step tour
  - Highlight target elements
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 12.2 Implement tour triggers
  - Detect new user
  - Offer tour on first builder visit
  - Store completion status
  - _Requirements: 7.1_

## 13. Inspiration Wall

- [x] 13.1 Create inspiration card component
  - Create `frontend/src/components/inspiration/InspirationCard.tsx`
  - Display thumbnail image
  - Implement click to load in builder
  - _Requirements: 11.2, 11.3_

- [x] 13.2 Create inspiration section
  - Display trending prompt cards
  - Implement filter functionality
  - Show curated defaults when empty
  - _Requirements: 11.1, 11.4, 11.5_

- [ ]* 13.3 Write property tests for inspiration
  - **Property 22: Inspiration Card Thumbnail**
  - **Property 23: Inspiration Filter Accuracy**
  - **Validates: Requirements 11.2, 11.4**

## 14. Focus States and Accessibility

- [x] 14.1 Implement consistent focus rings
  - Define focus ring styles
  - Apply to all focusable elements
  - Ensure visibility on all themes
  - _Requirements: 9.5_

- [ ]* 14.2 Write property tests for focus
  - **Property 17: Focus Ring Consistency**
  - **Validates: Requirements 9.5**

## 15. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
