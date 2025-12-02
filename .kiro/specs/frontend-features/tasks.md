# Implementation Plan

## 1. API Client Layer

- [x] 1.1 Create centralized API client
  - Create `frontend/src/lib/api-client.ts`
  - Configure base URL from environment
  - Implement request/response interceptors
  - Implement automatic token attachment
  - _Requirements: 1.1, 1.2_

- [x] 1.2 Implement error handling
  - Transform API errors to consistent format
  - Implement token refresh on 401
  - Provide user-friendly network error messages
  - _Requirements: 1.3, 1.4, 1.5_

- [ ]* 1.3 Write property tests for API client
  - **Property 1: Token Attachment**
  - **Property 2: Error Transformation**
  - **Property 3: Token Refresh on 401**
  - **Validates: Requirements 1.2, 1.3, 1.4**

## 2. Authentication Flow

- [x] 2.1 Create auth store
  - Create `frontend/src/stores/authStore.ts`
  - Implement login, register, logout actions
  - Implement checkAuth for initial load
  - Store user and token state
  - _Requirements: 2.1, 2.2, 2.4, 2.5_

- [x] 2.2 Create auth pages
  - Create `frontend/src/app/login/page.tsx`
  - Create `frontend/src/app/signup/page.tsx`
  - Implement form validation with Zod
  - Handle success/error states
  - _Requirements: 2.1, 2.2_

- [x] 2.3 Implement route protection
  - Create `frontend/src/components/auth/AuthGuard.tsx`
  - Redirect unauthenticated users to login
  - Preserve intended destination for redirect after login
  - _Requirements: 2.3_

- [ ]* 2.4 Write property tests for auth
  - **Property 7: Route Protection**
  - **Validates: Requirements 2.3**

## 3. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 4. Form Validation

- [x] 4.1 Create Zod validation schemas
  - Create `frontend/src/lib/validation/schemas.ts`
  - Define loginSchema, registerSchema
  - Define promptSchema for builder
  - Define templateSchema for marketplace
  - _Requirements: 3.1, 3.2_

- [x] 4.2 Create form components with validation
  - Integrate react-hook-form with Zod resolver
  - Display inline error messages
  - Highlight invalid fields
  - Clear errors on fix
  - _Requirements: 3.1, 3.2, 3.4_

- [ ]* 4.3 Write property tests for form validation
  - **Property 4: Form Validation Prevention**
  - **Property 5: Error Clearing on Fix**
  - **Property 6: Multiple Error Display**
  - **Validates: Requirements 3.3, 3.4, 3.5**

## 5. Prompt History Page

- [x] 5.1 Create history API functions
  - Create `frontend/src/lib/api/history.ts`
  - Implement list with pagination
  - Implement delete
  - _Requirements: 4.1, 4.3_

- [x] 5.2 Create history page
  - Create `frontend/src/app/history/page.tsx`
  - Display paginated list
  - Implement provider filter
  - Display skeleton while loading
  - Display empty state when no data
  - _Requirements: 4.1, 4.2, 4.4, 4.5_

- [ ]* 5.3 Write property tests for history
  - **Property 8: Provider Filter Accuracy**
  - **Validates: Requirements 4.2**

## 6. Image Gallery Page

- [x] 6.1 Create images API functions
  - Create `frontend/src/lib/api/images.ts`
  - Implement list with pagination
  - Implement download
  - Implement delete
  - _Requirements: 5.1, 5.3, 5.4_

- [x] 6.2 Create gallery page
  - Create `frontend/src/app/gallery/page.tsx`
  - Display image grid
  - Show public/private badges
  - Implement download functionality
  - Display empty state with CTA
  - _Requirements: 5.1, 5.2, 5.5_

- [ ]* 6.3 Write property tests for gallery
  - **Property 9: Public Badge Display**
  - **Validates: Requirements 5.2**

## 7. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 8. Template Marketplace

- [x] 8.1 Create templates API functions
  - Create `frontend/src/lib/api/templates.ts`
  - Implement list with search
  - Implement like/unlike
  - _Requirements: 6.1, 6.2, 6.3_

- [x] 8.2 Create marketplace page
  - Create `frontend/src/app/marketplace/page.tsx`
  - Display template cards with preview
  - Implement search functionality
  - Implement like with login check
  - Implement "Load in Builder" action
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ]* 8.3 Write property tests for marketplace
  - **Property 10: Like Count Update**
  - **Property 11: Search Filter Accuracy**
  - **Validates: Requirements 6.2, 6.3**

## 9. Upload/Analysis Flow

- [x] 9.1 Create upload component
  - Create `frontend/src/components/upload/ImageDropzone.tsx`
  - Implement drag-drop acceptance
  - Display image preview
  - Show upload progress
  - _Requirements: 7.1, 7.2_

- [x] 9.2 Create analysis result display
  - Display extracted prompt
  - Show error with retry option
  - Implement copy to clipboard
  - _Requirements: 7.3, 7.4, 7.5_

## 10. Internationalization (i18n)

- [x] 10.1 Create i18n system
  - Create `frontend/src/lib/i18n/index.ts`
  - Create EN translations `frontend/src/lib/i18n/en.ts`
  - Create TR translations `frontend/src/lib/i18n/tr.ts`
  - Implement t() function with fallback
  - _Requirements: 8.1, 8.4_

- [x] 10.2 Implement locale detection and persistence
  - Detect browser language on load
  - Persist preference to localStorage
  - Implement locale-aware formatting
  - _Requirements: 8.2, 8.3, 8.5_

- [x] 10.3 Create language toggle component
  - Create `frontend/src/components/LanguageToggle.tsx`
  - Switch all UI text on selection
  - _Requirements: 8.1_

- [ ]* 10.4 Write property tests for i18n
  - **Property 12: Language Switch Completeness**
  - **Property 13: Language Detection**
  - **Property 14: Language Persistence**
  - **Property 15: Translation Fallback**
  - **Property 16: Locale Formatting**
  - **Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5**

## 11. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 12. Error Handling

- [x] 12.1 Create toast system
  - Create `frontend/src/components/Toast.tsx`
  - Implement toast queue
  - Support success/error/info types
  - _Requirements: 9.1, 9.4_

- [x] 12.2 Create error boundary
  - Create `frontend/src/components/ErrorBoundary.tsx`
  - Display fallback UI on crash
  - Provide retry button
  - _Requirements: 9.2, 9.3, 9.5_

- [ ]* 12.3 Write property tests for error handling
  - **Property 17: Toast on Error**
  - **Property 18: Toast Queuing**
  - **Validates: Requirements 9.1, 9.4**

## 13. Theme System

- [x] 13.1 Create theme store
  - Create `frontend/src/stores/themeStore.ts`
  - Implement setTheme action
  - Track system preference changes
  - _Requirements: 10.1, 10.4_

- [x] 13.2 Implement theme persistence
  - Save theme to localStorage
  - Restore on page load
  - _Requirements: 10.2, 10.3_

- [x] 13.3 Create theme toggle component
  - Create `frontend/src/components/ThemeToggle.tsx`
  - Support Light/Dark/Neon/System options
  - Apply theme immediately on selection
  - _Requirements: 10.1, 10.5_

- [ ]* 13.4 Write property tests for themes
  - **Property 19: Theme Application**
  - **Property 20: Theme Persistence**
  - **Property 21: Theme Restoration**
  - **Validates: Requirements 10.1, 10.2, 10.3**

## 14. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
