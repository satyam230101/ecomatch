# EcoMatch Frontend - Complete Working Documentation

## Table of Contents
1. [Frontend Architecture Overview](#frontend-architecture-overview)
2. [Tech Stack](#tech-stack)
3. [Directory Structure](#directory-structure)
4. [Data Flow Architecture](#data-flow-architecture)
5. [API Communication Layer](#api-communication-layer)
6. [State Management](#state-management)
7. [Authentication & Authorization](#authentication--authorization)
8. [Routing & Navigation](#routing--navigation)
9. [User Flows](#user-flows)
10. [Component Organization](#component-organization)
11. [Request Lifecycle](#request-lifecycle)
12. [Key Features Explained](#key-features-explained)

---

## Frontend Architecture Overview

The EcoMatch frontend is a **Next.js 16** React application that serves as the user-facing interface for the industrial symbiosis marketplace. It connects to the **ms1-core-api** backend service running on `localhost:4000`.

### Architecture at a Glance

```
┌─────────────────────────────────────────┐
│   Next.js Frontend (Port 3000)          │
├─────────────────────────────────────────┤
│  ├─ Public Pages (/, /login, /signup)   │
│  ├─ Business Dashboard                  │
│  ├─ Admin Dashboard                     │
│  └─ Authenticated Routes                │
└──────────────┬──────────────────────────┘
               │ HTTP/REST + Bearer Token
               ▼
┌─────────────────────────────────────────┐
│   ms1-core-api Backend (Port 4000)      │
├─────────────────────────────────────────┤
│  ├─ Authentication Routes               │
│  ├─ Submission Management               │
│  ├─ Match Processing                    │
│  ├─ Verification Coordination           │
│  └─ Certificate Generation              │
└──────────────┬──────────────────────────┘
               │ Coordinates with ms2
               ▼
┌─────────────────────────────────────────┐
│   ms2-agent-service (Port 8000)         │
│   (Called by ms1 internally)            │
└─────────────────────────────────────────┘
```

---

## Tech Stack

### Core Framework
- **Next.js**: v16.2.10 - React framework with built-in routing and SSR
- **React**: v19.2.4 - UI component library
- **TypeScript**: v5 - Type-safe development

### Styling & UI
- **Tailwind CSS**: v4 - Utility-first CSS framework
- **Lucide React**: v1.24.0 - Icon library for UI elements

### Key Features Used
- **App Router** (Next.js 13+) - File-based routing system
- **Client Components** (`'use client'`) - For interactive UI with hooks
- **Fetch API** - For HTTP requests (browser native)
- **LocalStorage** - For persisting authentication tokens
- **Context API** - For global state management (AuthContext)

---

## Directory Structure

```
frontend/
├── src/
│   ├── app/                           # Next.js App Router
│   │   ├── layout.tsx                 # Root layout (HTML structure)
│   │   ├── page.tsx                   # Landing page (/)
│   │   ├── globals.css                # Global styles
│   │   ├── login/
│   │   │   └── page.tsx              # Login page (/login)
│   │   ├── signup/
│   │   │   └── page.tsx              # Signup page (/signup)
│   │   ├── dashboard/                # Protected business dashboard
│   │   │   ├── layout.tsx            # Dashboard wrapper
│   │   │   ├── page.tsx              # Dashboard home
│   │   │   ├── submit/
│   │   │   │   └── page.tsx          # Submit surplus material form
│   │   │   ├── deal/
│   │   │   │   └── page.tsx          # Active deals view
│   │   │   ├── match/
│   │   │   │   └── page.tsx          # Match details page
│   │   │   ├── certificate/
│   │   │   │   └── page.tsx          # Certificate view/download
│   │   │   └── verify-pending/
│   │   │       └── page.tsx          # Verification pending status
│   │   ├── admin/
│   │   │   └── page.tsx              # Admin dashboard (/admin)
│   │   ├── error.tsx                 # Error boundary
│   │   ├── not-found.tsx             # 404 page
│   │   └── favicon.ico               # Favicon
│   │
│   ├── components/
│   │   └── ThemeToggle.tsx           # Light/dark mode toggle
│   │
│   ├── context/
│   │   └── AuthContext.tsx           # Global authentication state
│   │
│   ├── lib/
│   │   └── api.ts                    # API client & request helpers
│   │
│   └── (public assets in ./public)
│
├── package.json                       # Dependencies
├── tsconfig.json                      # TypeScript config
├── next.config.ts                     # Next.js configuration
├── tailwind.config.ts                 # Tailwind CSS config
├── postcss.config.mjs                 # PostCSS config
├── eslint.config.mjs                  # ESLint config
└── README.md
```

### Key Directory Explanations

| Directory | Purpose |
|-----------|---------|
| `app/` | Contains all routes and pages (Next.js App Router) |
| `components/` | Reusable React components shared across pages |
| `context/` | Global state management (currently only AuthContext) |
| `lib/` | Utility functions and API client |
| `public/` | Static assets (images, favicons, etc.) |

---

## Data Flow Architecture

### High-Level Data Flow

```
User Interaction
       │
       ▼
┌──────────────────┐
│  React Component │ ('use client' component in Next.js)
└────────┬─────────┘
         │ useState() / useContext()
         ▼
┌──────────────────────────────┐
│  API Layer (api.ts)          │
│  - Formats request           │
│  - Adds auth headers         │
│  - Handles errors            │
└────────┬─────────────────────┘
         │ fetch(BASE_URL + path)
         ▼
┌──────────────────────────────┐
│  ms1-core-api (Port 4000)    │
│  - Validates token           │
│  - Processes business logic  │
│  - Coordinates with ms2      │
│  - Returns JSON response     │
└────────┬─────────────────────┘
         │ Response JSON
         ▼
┌──────────────────────────────┐
│  Frontend receives response  │
│  - Updates state             │
│  - Re-renders component      │
│  - Shows success/error       │
└──────────────────────────────┘
```

---

## API Communication Layer

### API Client Structure (`src/lib/api.ts`)

The frontend has a centralized API client that handles all communication with the backend.

#### Base Configuration

```typescript
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
```

- **Production**: Configured via `NEXT_PUBLIC_API_BASE_URL` environment variable
- **Development**: Defaults to `http://localhost:4000` (ms1-core-api)
- **Public**: Must be prefixed with `NEXT_PUBLIC_` to be accessible in browser

#### Authentication Headers

```typescript
function getHeaders() {
  const token = localStorage.getItem('ecomatch_token');
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}
```

- Token stored in `localStorage` key: `ecomatch_token`
- Every request includes token as `Authorization: Bearer <token>`
- Token is retrieved from localStorage (client-side only)

#### Generic Request Function

```typescript
export async function request(path: string, options: RequestInit = {}) {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    // Error handling...
    throw new Error(errorData.message);
  }
  
  return response.json();
}
```

- Wraps native `fetch()` API
- Automatically adds headers and BASE_URL
- Handles errors consistently
- Returns parsed JSON

### API Endpoints

The frontend exposes these API methods through the `api` object:

#### Authentication
- `api.signup(body)` → `POST /auth/signup`
- `api.login(body)` → `POST /auth/login`

#### Submissions (Surplus Material)
- `api.createSubmission(body)` → `POST /submissions`
- `api.getSubmission(id)` → `GET /submissions/{id}`
- `api.getSubmissions()` → `GET /submissions`
- `api.deleteSubmission(id)` → `DELETE /submissions/{id}`

#### Matches
- `api.getMatch(matchId)` → `GET /matches/{matchId}`
- `api.getMatchBySubmission(submissionId)` → `GET /matches/submission/{submissionId}`
- `api.getMatches()` → `GET /matches`

#### Outreach (Match Acceptance/Rejection)
- `api.acceptMatch(matchId)` → `POST /outreach/{matchId}/accept`
- `api.rejectMatch(matchId)` → `POST /outreach/{matchId}/reject`

#### Verification (Proof of Material Reuse)
- `api.submitEvidence(matchId, body)` → `POST /verification/{matchId}/submit`
- `api.confirmVerification(matchId, body)` → `POST /verification/{matchId}/confirm`
- `api.getVerificationRecords(matchId)` → `GET /verification/{matchId}`

#### File Upload
- `api.uploadPhoto(formData)` → `POST /uploads` (multipart form data)

#### Certificates
- `api.getCertificate(matchId)` → `GET /certificates/match/{matchId}`
- `api.issueCertificate(matchId)` → `POST /certificates/{matchId}/issue`

#### Admin Only
- `api.getAdminVerifications()` → `GET /admin/queue/verifications`
- `api.getAdminEvents()` → `GET /admin/monitoring/events`
- `api.getAdminHaulers()` → `GET /admin/haulers`
- `api.createAdminHauler(body)` → `POST /admin/haulers`
- `api.getAdminBusinesses()` → `GET /admin/businesses`

#### Business Profile
- `api.getBusinessProfile(businessId)` → `GET /businesses/{businessId}`
- `api.updateProfile(businessId, body)` → `PUT /businesses/{businessId}`
- `api.deleteAccount()` → `DELETE /auth/account`

---

## State Management

### AuthContext (`src/context/AuthContext.tsx`)

The application uses **React Context API** for global authentication state.

#### Context Structure

```typescript
interface AuthContextType {
  user: User | null;                    // Current logged-in user
  token: string | null;                 // JWT token
  loading: boolean;                     // Loading state during init
  login: (email, password) => Promise;  // Login function
  signup: (signupData) => Promise;      // Signup function
  logout: () => void;                   // Logout function
  deleteAccount: () => Promise;         // Delete account function
  updateUser: (updatedUser) => void;    // Update user object
  isAuthenticated: boolean;             // Boolean flag
}
```

#### User Object

```typescript
interface User {
  id: string;              // User ID
  email: string;           // User email
  role: 'business' | 'admin';  // User role
  businessId?: string;     // Associated business ID (if role = business)
  businessName?: string;   // Business name
}
```

### Data Persistence

#### LocalStorage Keys
- `ecomatch_token` → JWT token for API authentication
- `ecomatch_user` → JSON stringified user object

#### Initialization Flow (on page load)

```
Page Loads
    ↓
AuthProvider checks localStorage
    ├─ If token & user found:
    │   └─ Restore state (setToken, setUser)
    └─ If not found:
        └─ Keep as null
    ↓
Set loading = false
    ↓
Routing guards trigger
    (If no token + not public path → redirect to /login)
```

### State Updates

**On Login:**
1. Call `api.login(email, password)`
2. Backend returns `{ token, userId, email, role, businessId, businessName }`
3. Save token → localStorage
4. Save user object → localStorage
5. Update React state
6. Redirect to `/dashboard` or `/admin`

**On Logout:**
1. Clear localStorage
2. Clear React state
3. Redirect to `/`

---

## Authentication & Authorization

### Token Management

#### Storage
- Tokens stored in **browser LocalStorage** (not cookies)
- Persists across page reloads
- Lost when browser cache is cleared

#### Transmission
- Added to every API request via `Authorization` header
- Format: `Authorization: Bearer <token>`
- Managed automatically by `getHeaders()` function

#### Token Lifecycle

```
User Signup/Login
    ↓
Backend generates JWT token
    ↓
Frontend receives token in response
    ↓
Token stored in localStorage
    ↓
Frontend adds to every request header
    ↓
Backend validates token signature
    ├─ Valid → Process request
    └─ Invalid/Expired → Return 401 error
    ↓
Frontend catches 401 → Redirect to /login
```

### Protected Routes

Routes are protected by `AuthProvider` logic in `AuthContext.tsx`:

```typescript
useEffect(() => {
  if (loading) return;
  
  const publicPaths = ['/login', '/signup', '/'];
  const isPublicPath = publicPaths.includes(pathname);
  
  if (!token && !isPublicPath) {
    // No token + not public path → Redirect to login
    router.push('/login');
  } else if (token && isPublicPath) {
    // Has token + is public path → Redirect to dashboard/admin
    router.push('/dashboard');  // or '/admin' for admins
  }
}, [token, pathname, loading]);
```

### Role-Based Access

Two user roles:
1. **business** - Regular business user
   - Access: `/dashboard` and its sub-routes
   - Cannot access: `/admin`

2. **admin** - Administrator
   - Access: `/admin` dashboard
   - Cannot access: `/dashboard` (redirected to `/admin`)

---

## Routing & Navigation

### Next.js App Router

EcoMatch uses **Next.js App Router** (file-based routing):

```
Directory Structure → URL Path

/app/page.tsx → /
/app/login/page.tsx → /login
/app/signup/page.tsx → /signup
/app/dashboard/page.tsx → /dashboard
/app/dashboard/submit/page.tsx → /dashboard/submit
/app/admin/page.tsx → /admin
```

### Route Protection Flow

```
User Navigates to URL
    ↓
Next.js Router receives request
    ↓
Component renders on client
    ↓
AuthContext useEffect fires
    ├─ Check if token exists
    ├─ Check if route is public
    ├─ If unauthorized:
    │   └─ Redirect to /login via useRouter.push()
    └─ If authorized:
        └─ Allow page to render
```

### Navigation Methods

#### Server-Side Navigation (Router)
```typescript
import { useRouter } from 'next/navigation';

const router = useRouter();
router.push('/dashboard');  // Navigate to dashboard
```

#### Client-Side Navigation (Link)
```typescript
import Link from 'next/link';

<Link href="/dashboard/submit">Submit Surplus</Link>
```

---

## User Flows

### 1. Signup Flow

```
┌─ User visits /signup
│
├─ Enters email, password, business info
│
├─ Clicks "Sign Up"
│     └─ Form validation
│
├─ Calls api.signup({
│     email, password, businessName, role
│   })
│
├─ Backend processes:
│     ├─ Validates input
│     ├─ Checks duplicate email
│     ├─ Hashes password
│     ├─ Creates business & user records
│     └─ Returns token + user object
│
├─ Frontend receives response:
│     ├─ Stores token in localStorage
│     ├─ Stores user in localStorage
│     ├─ Updates AuthContext state
│     └─ Redirects to /dashboard
│
└─ User sees dashboard
```

**Data Sent:**
```json
{
  "email": "contact@company.com",
  "password": "hashedPassword",
  "businessName": "Green Manufacturing Inc",
  "role": "business"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "userId": "user_123",
  "email": "contact@company.com",
  "businessId": "biz_456",
  "businessName": "Green Manufacturing Inc",
  "role": "business"
}
```

### 2. Login Flow

```
┌─ User visits /login
│
├─ Enters email & password
│
├─ Clicks "Sign In"
│
├─ Calls api.login({ email, password })
│
├─ Backend verifies credentials
│     ├─ Finds user by email
│     ├─ Compares password hash
│     ├─ If valid: generates JWT token
│     └─ If invalid: returns 401 error
│
├─ Frontend receives response:
│     ├─ Stores token & user in localStorage
│     ├─ Updates AuthContext
│     └─ Redirects to /dashboard (or /admin if admin)
│
└─ User authenticated & logged in
```

### 3. Submission (Surplus Material) Flow

```
┌─ Authenticated user visits /dashboard/submit
│
├─ User fills form:
│  ├─ Material description (text/photo)
│  ├─ Disposal cost per unit ($)
│  └─ Disposal frequency (weekly/monthly/etc)
│
├─ Optionally uploads photo:
│  └─ Calls api.uploadPhoto(formData)
│      ├─ Sends file as multipart form-data
│      └─ Backend returns photo URL
│
├─ Submits form:
│  └─ Calls api.createSubmission({
│      rawDescription,
│      photoRef,
│      disposalCostPerUnit,
│      disposalFrequency,
│      businessId (from auth)
│    })
│
├─ Backend processes submission:
│  ├─ Creates submission record
│  ├─ Calls ms2-agent-service Scout Agent
│  │   ├─ Classifies material
│  │   ├─ Flags hazardous materials
│  │   └─ Returns classification + confidence
│  └─ Stores classification in database
│
├─ Backend returns response:
│  └─ { submissionId, classification, ... }
│
├─ Frontend stores response:
│  ├─ Updates local state
│  └─ Redirects to /dashboard
│
└─ User sees submission in their list
```

### 4. Match (Material Pairing) Flow

```
┌─ Backend identifies a match candidate:
│  ├─ Another business can use this material
│  └─ Uses ms2 Alchemist Agent to score match
│
├─ If match confidence ≥ 0.7:
│  ├─ Creates match record
│  ├─ Stores match in database
│  └─ Makes visible to both businesses
│
├─ Frontend fetches match:
│  ├─ User visits /dashboard
│  ├─ Calls api.getMatches()
│  └─ Displays match card with:
│     ├─ Material type
│     ├─ Estimated savings
│     ├─ Target business name (hidden until accepted)
│     └─ Accept/Reject buttons
│
├─ User clicks "Accept":
│  └─ Calls api.acceptMatch(matchId)
│      ├─ Backend marks acceptance
│      ├─ Sends notification to other business
│      └─ Triggers verification workflow
│
├─ User clicks "Reject":
│  └─ Calls api.rejectMatch(matchId)
│      └─ Backend marks rejection
│
└─ Match status transitions
```

### 5. Verification Flow

```
┌─ Both businesses have accepted match
│
├─ Frontend shows verification widget
│  └─ Asks for proof:
│     ├─ Photo of material handoff
│     ├─ Weight/quantity evidence
│     └─ Timestamp
│
├─ User submits evidence:
│  └─ Calls api.submitEvidence(matchId, {
│      evidenceType: 'photo',
│      evidenceUrl: 'uploaded_photo_url'
│    })
│
├─ Backend receives evidence:
│  ├─ Stores verification_record
│  └─ Waits for other business's evidence
│
├─ When both sides verified:
│  ├─ Calls ms2 Verification Agent
│  ├─ Agent calculates:
│  │  ├─ CO2 avoided
│  │  └─ Dollar savings
│  └─ Creates certificate data
│
├─ Frontend polling:
│  ├─ Repeatedly calls api.getVerificationRecords()
│  └─ Displays status:
│     ├─ "Awaiting your evidence"
│     ├─ "Awaiting partner verification"
│     ├─ "Verified - Certificate ready"
│     └─ "Completed"
│
└─ User can view certificate at /dashboard/certificate
```

### 6. Certificate Issuance Flow

```
┌─ Both businesses verified the material transfer
│
├─ Frontend calls api.issueCertificate(matchId)
│
├─ Backend:
│  ├─ Triggers ms2 Verification Agent
│  ├─ Calculates final metrics:
│  │  ├─ CO2e avoided (kg)
│  │  └─ Dollar savings
│  ├─ Creates certificate record
│  └─ Returns certificate data
│
├─ Frontend displays certificate:
│  ├─ Shows impact metrics
│  ├─ Shows material type & quantity
│  ├─ Shows participating businesses
│  └─ Provides PDF download option
│
└─ Certificate stored in database for audit trail
```

---

## Component Organization

### Layout Hierarchy

```
layout.tsx (Root Layout)
├─ HTML structure
├─ Body styles
└─ AuthProvider
    └─ ThemeToggle
        (Accessible to all routes)

page.tsx (Landing Page)
├─ Not protected
├─ Shows EcoMatch features
└─ CTA buttons to /signup or /login

login/page.tsx
├─ Not protected
└─ Login form

signup/page.tsx
├─ Not protected
└─ Registration form

dashboard/layout.tsx (Protected Layout)
├─ Sidebar/header
├─ Navigation to dashboard routes
└─ Wrapped content

dashboard/page.tsx
├─ Protected (requires token + role=business)
├─ Shows all submissions
├─ Shows all matches
└─ Action buttons

dashboard/submit/page.tsx
├─ Protected
├─ Submission form
├─ Photo upload
└─ Material description

dashboard/match/page.tsx
├─ Protected
└─ Match details & actions

dashboard/certificate/page.tsx
├─ Protected
└─ Certificate display & download

admin/page.tsx
├─ Protected (requires role=admin)
├─ Admin monitoring dashboard
└─ Queue management
```

### Component Types

#### Page Components
- Located in `/app/**/page.tsx`
- Have 'use client' directive (client-side rendering)
- Handle routing and page-level logic
- May fetch data on mount

#### Layout Components
- Located in `/app/**/layout.tsx`
- Provide wrapper structure
- Can contain shared UI (header, sidebar)
- Used by multiple page components

#### Reusable Components
- Located in `/components/`
- Example: `ThemeToggle.tsx`
- Can be imported into any page
- Handle specific UI concerns

---

## Request Lifecycle

### Complete Example: Submitting Surplus Material

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. USER INTERACTION (Browser)                                   │
└─────────────────────────────────────────────────────────────────┘
User fills form:
  - Description: "2 tons of plastic scrap"
  - Cost: $50/ton
  - Frequency: monthly
  - Uploads photo

Clicks "Submit Surplus"

┌─────────────────────────────────────────────────────────────────┐
│ 2. FORM VALIDATION (React Component)                            │
└─────────────────────────────────────────────────────────────────┘
Component validates:
  ✓ Description not empty
  ✓ Cost is valid number
  ✓ Frequency selected
  ✓ Photo uploaded (optional)

If invalid: Show error message
If valid: Continue to API call

┌─────────────────────────────────────────────────────────────────┐
│ 3. API CALL PREPARATION (api.ts)                                │
└─────────────────────────────────────────────────────────────────┘
Call: api.createSubmission(formData)

Prepares request:
  BASE_URL = "http://localhost:4000"
  PATH = "/submissions"
  METHOD = "POST"
  BODY = JSON.stringify({
    rawDescription: "2 tons of plastic scrap",
    photoRef: "photo_url",
    disposalCostPerUnit: 50,
    disposalFrequency: "monthly"
  })
  HEADERS = {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIs...'
  }

┌─────────────────────────────────────────────────────────────────┐
│ 4. NETWORK REQUEST (Browser Fetch API)                          │
└─────────────────────────────────────────────────────────────────┘
fetch("http://localhost:4000/submissions", {
  method: "POST",
  headers: {...},
  body: {...}
})

Network request sent over HTTP/HTTPS

┌─────────────────────────────────────────────────────────────────┐
│ 5. BACKEND PROCESSING (ms1-core-api, Port 4000)                │
└─────────────────────────────────────────────────────────────────┘
Request received by Express/FastAPI server

Steps:
  1. Middleware validates request structure
  2. Authenticates token → Extract userId & businessId
  3. Validates input fields
  4. Creates submission record in database
  5. Calls ms2-agent-service (via internal HTTP)
     
     POST http://localhost:8000/classify
     {
       submissionId: "sub_123",
       rawDescription: "2 tons of plastic scrap",
       photoRef: "photo_url",
       disposalCostPerUnit: 50,
       disposalFrequency: "monthly"
     }
     
  6. ms2 Scout Agent returns:
     {
       primaryCategory: "plastic_waste",
       confidence: 0.92,
       hazardFlag: false,
       composit: {...}
     }
  
  7. Stores classification in database
  8. Returns response with submission ID & classification

┌─────────────────────────────────────────────────────────────────┐
│ 6. RESPONSE SENT BACK                                           │
└─────────────────────────────────────────────────────────────────┘
HTTP Response (200 OK):
{
  "submissionId": "sub_123",
  "status": "classified",
  "classification": {
    "primaryCategory": "plastic_waste",
    "confidence": 0.92,
    "hazardFlag": false
  },
  "createdAt": "2026-07-19T...",
  "message": "Submission created successfully"
}

Response travels over network back to browser

┌─────────────────────────────────────────────────────────────────┐
│ 7. FRONTEND RECEIVES RESPONSE (api.ts)                          │
└─────────────────────────────────────────────────────────────────┘
response.ok = true (status 200)
↓
response.json() parses JSON
↓
Returns parsed object to component

┌─────────────────────────────────────────────────────────────────┐
│ 8. STATE UPDATE (React Component)                               │
└─────────────────────────────────────────────────────────────────┘
try {
  const result = await api.createSubmission(formData)
  
  // Update component state
  setSubmissions([...submissions, result])
  setSuccess("Submission created!")
  setLoading(false)
  
} catch (error) {
  setError(error.message)
  setLoading(false)
}

┌─────────────────────────────────────────────────────────────────┐
│ 9. UI RE-RENDER                                                 │
└─────────────────────────────────────────────────────────────────┘
React re-renders component:
  - Hide loading spinner
  - Show success message
  - Add new submission to list
  - Redirect to dashboard

┌─────────────────────────────────────────────────────────────────┐
│ 10. BACKGROUND PROCESSING                                       │
└─────────────────────────────────────────────────────────────────┘
Backend continues (asynchronously):
  1. If match is found:
     - Calls ms2 Alchemist Agent for compatibility
     - If confidence ≥ 0.7:
       - Creates match record
       - Notifies both businesses
  
  2. Prepares match proposal via ms2 Negotiator Agent
  
  3. Stores everything in database

Frontend may poll:
  - User visits /dashboard
  - Calls api.getMatches()
  - If matches found: displays them
  - User can accept/reject
```

---

## Key Features Explained

### 1. Material Submission

**What happens:**
- User describes a surplus material
- Optionally uploads a photo
- Specifies disposal cost & frequency

**Where it goes:**
- Stored in `submissions` table
- Forwarded to ms2 Scout Agent for classification
- Classification stored alongside submission

**Frontend code location:**
- `/dashboard/submit/page.tsx` - Submission form

### 2. Material Classification

**What happens:**
- Scout Agent analyzes material description & photo
- Determines material category (organic, plastic, metal, etc.)
- Flags hazardous materials
- Returns confidence score

**Where it's done:**
- ms2-agent-service (called by ms1 backend)
- Results stored in database

**Frontend display:**
- Dashboard shows classification status
- User can see what material was identified

### 3. Match Finding

**What happens:**
- Backend searches for businesses that need this material
- Alchemist Agent scores compatibility
- Only matches with confidence ≥ 0.7 are shown

**Frontend:**
- User sees "New Match Found!" notification
- Can view match details
- Can accept or reject

### 4. Proposal Generation

**What happens:**
- Negotiator Agent drafts proposal text
- Creates terms (price, frequency, contract length)
- Sends to both businesses through their dashboards

**Frontend:**
- User sees proposal card
- Can accept (triggers verification) or reject

### 5. Verification

**What happens:**
- User provides proof of material received
- Photos, weight, signature needed
- When both sides verify → triggers certificate generation

**Frontend:**
- Verification widget shows upload form
- Displays status (awaiting partner, verified, etc.)

### 6. Certificate Generation

**What happens:**
- Verification Agent calculates CO2 avoided & cost savings
- Certificate created with impact metrics
- Available for download/sharing

**Frontend:**
- `/dashboard/certificate/` shows certificate
- Can view/download PDF
- Shareable for marketing

---

## Error Handling

### API Errors

```typescript
// In api.ts
if (!response.ok) {
  let errorData;
  try {
    errorData = await response.json();
  } catch {
    errorData = { message: 'An unknown error occurred' };
  }
  const err = new Error(errorData.message);
  throw err;
}
```

### Component Error Handling

```typescript
try {
  const result = await api.createSubmission(formData);
  // Success handling
} catch (err: any) {
  setError(err.message || 'Request failed');
  setLoading(false);
}
```

### Common Error Scenarios

| Error | Cause | Frontend Behavior |
|-------|-------|-------------------|
| 401 Unauthorized | Token expired/invalid | Redirect to /login |
| 400 Bad Request | Invalid input | Show validation error |
| 404 Not Found | Resource doesn't exist | Show "Not found" message |
| 500 Server Error | Backend error | Show generic error message |
| Network Error | No connection | Show "Connection failed" |

---

## Performance Considerations

### 1. Image Optimization
- Photos uploaded to backend
- Stored with compression
- URL returned to frontend
- Frontend displays via `<img>` tag

### 2. Lazy Loading
- Submissions/matches loaded on page visit
- Not pre-fetched on login
- Reduces initial page load time

### 3. Polling vs Real-time
- Frontend uses polling for verification status
- No WebSocket/real-time updates in Phase 1
- User refreshes or polling fetches latest state

### 4. LocalStorage
- Token & user cached in localStorage
- Persists across page reloads
- Reduces login requirement

---

## Environment Configuration

### .env.local (Development)

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

### Build-time vs Runtime

- `NEXT_PUBLIC_*` variables: Available in browser at runtime
- Other variables: Only available during build (server-side)

### Production Deployment

```
NEXT_PUBLIC_API_BASE_URL=https://api.ecomatch.com
```

---

## Debugging Tips

### 1. Check Network Tab
- Open DevTools → Network tab
- Submit form
- See request URL, headers, response

### 2. Check Console
- DevTools → Console tab
- Look for fetch errors
- Component errors logged here

### 3. Check LocalStorage
- DevTools → Application → LocalStorage
- Check `ecomatch_token` and `ecomatch_user`

### 4. Check Component State
- React DevTools extension
- Inspect AuthContext values
- Check component state/props

### 5. API Response
- Network tab → Click request
- Response tab shows JSON
- Verify structure matches expected format

---

## Summary

The EcoMatch frontend is a **Next.js-based React application** that:

1. **Authenticates users** via login/signup (stores JWT in localStorage)
2. **Manages global state** through AuthContext (authentication info)
3. **Makes API requests** through centralized api.ts client (adds token to headers)
4. **Routes requests** to ms1-core-api (port 4000)
5. **Coordinates with ms2** indirectly (backend calls ms2 agents internally)
6. **Displays results** in protected dashboard and admin routes
7. **Handles user flows** from submission through certificate generation
8. **Manages errors** gracefully with user-friendly messages

**Data flow:** User Action → React Component → api.ts (adds headers) → HTTP Request → ms1-core-api → ms2-agent-service (if needed) → Response back → Component State Update → UI Re-render

