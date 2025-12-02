# Design Document - Frontend Features

## Overview

This design document describes the frontend feature architecture for FLUX AI PRO, including API client, authentication, form validation, pages, and internationalization.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Next.js App Router                        │
├─────────────────────────────────────────────────────────────────┤
│  Pages                                                           │
│  ├── / (Home)                                                   │
│  ├── /builder (Prompt Builder)                                  │
│  ├── /history (Prompt History)                                  │
│  ├── /gallery (Image Gallery)                                   │
│  ├── /marketplace (Templates)                                   │
│  ├── /login, /signup (Auth)                                     │
│  └── /dashboard (Protected)                                     │
├─────────────────────────────────────────────────────────────────┤
│  State Management (Zustand)                                      │
│  ├── authStore (user, tokens, login, logout)                    │
│  ├── promptStore (config, history)                              │
│  ├── themeStore (theme, setTheme)                               │
│  └── i18nStore (locale, setLocale)                              │
├─────────────────────────────────────────────────────────────────┤
│  API Layer                                                       │
│  ├── apiClient (base, interceptors)                             │
│  ├── authApi (login, register, me, refresh)                     │
│  ├── historyApi (list, delete)                                  │
│  ├── imagesApi (list, download, delete)                         │
│  └── templatesApi (list, like, search)                          │
└─────────────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### 1. API Client (`lib/api-client.ts`)

```typescript
interface ApiClientConfig {
  baseURL: string;
  timeout: number;
}

interface ApiError {
  message: string;
  code: string;
  status: number;
}

class ApiClient {
  constructor(config: ApiClientConfig);
  get<T>(url: string, config?: RequestConfig): Promise<T>;
  post<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T>;
  put<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T>;
  delete<T>(url: string, config?: RequestConfig): Promise<T>;
  setAuthToken(token: string): void;
  clearAuthToken(): void;
}
```

### 2. Auth Store (`stores/authStore.ts`)

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  credits: number;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}
```

### 3. Form Validation (`lib/validation/schemas.ts`)

```typescript
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const promptSchema = z.object({
  scene: z.object({
    description: z.string().min(1, 'Description is required'),
  }),
  // ... other fields
});
```

### 4. i18n System (`lib/i18n/index.ts`)

```typescript
type Locale = 'en' | 'tr';

interface I18nConfig {
  defaultLocale: Locale;
  fallbackLocale: Locale;
  locales: Locale[];
}

function t(key: string, params?: Record<string, string>): string;
function formatNumber(value: number, locale: Locale): string;
function formatDate(date: Date, locale: Locale): string;
function detectLocale(): Locale;
```

### 5. Theme System (`lib/theme/index.ts`)

```typescript
type Theme = 'light' | 'dark' | 'neon' | 'system';

interface ThemeState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark' | 'neon';
  setTheme: (theme: Theme) => void;
}

function getSystemTheme(): 'light' | 'dark';
function applyTheme(theme: Theme): void;
```

## Data Models

### PromptHistory

```typescript
interface PromptHistory {
  id: string;
  prompt: string;
  provider: string;
  model: string;
  createdAt: Date;
  imageUrl?: string;
}
```

### GalleryImage

```typescript
interface GalleryImage {
  id: string;
  url: string;
  prompt: string;
  provider: string;
  isPublic: boolean;
  createdAt: Date;
  width: number;
  height: number;
}
```

### MarketplaceTemplate

```typescript
interface MarketplaceTemplate {
  id: string;
  name: string;
  description: string;
  preview: string;
  config: PromptConfig;
  author: { id: string; name: string };
  likes: number;
  usageCount: number;
  isLiked: boolean;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Token Attachment
*For any* authenticated API request, the Authorization header SHALL contain the current access token.
**Validates: Requirements 1.2**

### Property 2: Error Transformation
*For any* API error response, the client SHALL transform it to a consistent ApiError format.
**Validates: Requirements 1.3**

### Property 3: Token Refresh on 401
*For any* 401 response with valid refresh token, the client SHALL attempt token refresh before failing.
**Validates: Requirements 1.4**

### Property 4: Form Validation Prevention
*For any* form with validation errors, submission SHALL be prevented until errors are fixed.
**Validates: Requirements 3.3**

### Property 5: Error Clearing on Fix
*For any* form field error, fixing the field SHALL immediately clear the error message.
**Validates: Requirements 3.4**

### Property 6: Multiple Error Display
*For any* form with multiple errors, all errors SHALL be displayed simultaneously.
**Validates: Requirements 3.5**

### Property 7: Route Protection
*For any* protected route access without authentication, the user SHALL be redirected to login.
**Validates: Requirements 2.3**

### Property 8: Provider Filter Accuracy
*For any* provider filter selection, only prompts matching that provider SHALL be displayed.
**Validates: Requirements 4.2**

### Property 9: Public Badge Display
*For any* public image in gallery, the public badge SHALL be visible.
**Validates: Requirements 5.2**

### Property 10: Like Count Update
*For any* template like action, the like count SHALL increment and UI SHALL update.
**Validates: Requirements 6.2**

### Property 11: Search Filter Accuracy
*For any* marketplace search query, only templates matching name/description SHALL be shown.
**Validates: Requirements 6.3**

### Property 12: Language Switch Completeness
*For any* language selection, all UI text SHALL switch to the selected language.
**Validates: Requirements 8.1**

### Property 13: Language Detection
*For any* page load without saved preference, the browser language SHALL be detected.
**Validates: Requirements 8.2**

### Property 14: Language Persistence
*For any* language change, the preference SHALL be persisted to localStorage.
**Validates: Requirements 8.3**

### Property 15: Translation Fallback
*For any* missing translation key, the English translation SHALL be used as fallback.
**Validates: Requirements 8.4**

### Property 16: Locale Formatting
*For any* number or date display, formatting SHALL match the current locale.
**Validates: Requirements 8.5**

### Property 17: Toast on Error
*For any* error occurrence, a toast notification SHALL be displayed.
**Validates: Requirements 9.1**

### Property 18: Toast Queuing
*For any* multiple simultaneous errors, toasts SHALL be queued appropriately.
**Validates: Requirements 9.4**

### Property 19: Theme Application
*For any* theme selection, the theme SHALL be applied immediately to all components.
**Validates: Requirements 10.1**

### Property 20: Theme Persistence
*For any* theme change, the preference SHALL be persisted to localStorage.
**Validates: Requirements 10.2**

### Property 21: Theme Restoration
*For any* page load with saved theme, the saved theme SHALL be restored.
**Validates: Requirements 10.3**

## Error Handling

### API Errors

| Status | User Message | Action |
|--------|--------------|--------|
| 400 | Validation error details | Show inline errors |
| 401 | Session expired | Redirect to login |
| 403 | Access denied | Show error toast |
| 404 | Not found | Show 404 page |
| 429 | Too many requests | Show retry timer |
| 500 | Server error | Show error toast + retry |

### Component Errors

- Error boundaries catch component crashes
- Fallback UI with retry button
- Error details logged to console (dev only)

## Testing Strategy

### Property-Based Testing

- Library: **fast-check** for TypeScript
- Minimum iterations: 100 per property
- Format: `**Feature: frontend-features, Property {number}: {property_text}**`

### Test Categories

1. **API Client Tests**: Token attachment, error handling, refresh
2. **Auth Tests**: Login, logout, route protection
3. **Form Tests**: Validation, error display, submission
4. **i18n Tests**: Language switch, detection, formatting
5. **Theme Tests**: Application, persistence, restoration
6. **Component Tests**: Rendering, interactions, states
