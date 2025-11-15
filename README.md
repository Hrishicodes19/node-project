# Screens & Playlists System

A full-stack application for managing screens and playlists with a meeting room conflict resolver utility.

## 📋 Table of Contents

- [Setup Steps](#setup-steps)
- [Data Model Diagram](#data-model-diagram)
- [API Shapes](#api-shapes)
- [Validation & Security](#validation--security)
- [Decisions Log](#decisions-log)
- [Seed Script](#seed-script)
- [Test Plan](#test-plan)

## 🚀 Setup Steps

### Prerequisites

- Node.js (v18 or higher)
- pnpm (or npm)
- MongoDB (running locally or connection string)

### Installation

1. **Clone the repository** (if applicable) or navigate to the project directory

2. **Install dependencies**

   ```bash
   # Install root dependencies (if needed)
   pnpm install

   # Install backend dependencies
   cd backend
   pnpm install

   # Install frontend dependencies
   cd ../frontend
   pnpm install

   # Install meeting room resolver dependencies
   cd ../meeting-room-resolver
   pnpm install
   ```

3. **Configure environment variables**

   ```bash
   # Copy the example env file
   cp env.example backend/.env

   # Edit backend/.env with your MongoDB connection string
   # MONGODB_URI=mongodb://localhost:27017/screens-playlists
   # PORT=3001
   # JWT_SECRET=your-super-secret-jwt-key-change-in-production
   ```

4. **Run the seed script** (populates database with test data)

   ```bash
   cd backend
   pnpm seed
   ```

5. **Start the backend server**

   ```bash
   cd backend
   pnpm dev
   ```

   The backend will run on `http://localhost:3001`

6. **Start the frontend** (in a new terminal)

   ```bash
   cd frontend
   pnpm dev
   ```

   The frontend will run on `http://localhost:3000`

7. **Run tests for meeting room resolver**

   ```bash
   cd meeting-room-resolver
   pnpm test
   ```

## 📊 Data Model Diagram

```
┌─────────────────┐
│      User       │
├─────────────────┤
│ _id: ObjectId   │
│ email: string   │
│ password: hash  │
│ role: enum      │  (ADMIN | EDITOR)
│ timestamps      │
└─────────────────┘

┌─────────────────┐
│     Screen      │
├─────────────────┤
│ _id: ObjectId   │
│ name: string    │  (indexed for search)
│ isActive: bool  │
│ timestamps      │
└─────────────────┘

┌─────────────────┐
│    Playlist     │
├─────────────────┤
│ _id: ObjectId   │
│ name: string    │  (indexed for search)
│ itemUrls: []    │  (max 10 items)
│ timestamps      │
└─────────────────┘
```

### Relationships

- **User** → **Screens/Playlists**: Users authenticate and have roles (ADMIN/EDITOR)
- **Screens**: Independent entities, can be toggled active/inactive
- **Playlists**: Independent entities, contain up to 10 URL items

## 🔌 API Shapes

### Authentication

#### POST /api/auth/login

**Request:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

**Error Response (400/401):**
```json
{
  "error": "Invalid credentials",
  "details": [
    {
      "msg": "Valid email is required",
      "param": "email"
    }
  ]
}
```

### Screens

#### GET /api/screens

**Query Parameters:**
- `search` (optional): Case-insensitive search on name
- `page` (optional, default: 1): Page number
- `limit` (optional, default: 10, max: 100): Items per page

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "screens": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Main Lobby Screen",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 25,
  "page": 1,
  "limit": 10
}
```

**Error Response (401):**
```json
{
  "error": "No token provided"
}
```

#### PUT /api/screens/:id

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "screen": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Main Lobby Screen",
    "isActive": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Response (403):**
```json
{
  "error": "Editor or Admin role required"
}
```

**Error Response (404):**
```json
{
  "error": "Screen not found"
}
```

### Playlists

#### GET /api/playlists

**Query Parameters:**
- `search` (optional): Case-insensitive search on name
- `page` (optional, default: 1): Page number
- `limit` (optional, default: 10, max: 100): Items per page

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "playlists": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Welcome Playlist",
      "itemCount": 3
    }
  ],
  "total": 15,
  "page": 1,
  "limit": 10
}
```

#### POST /api/playlists

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "name": "New Playlist",
  "itemUrls": [
    "https://example.com/video1.mp4",
    "https://example.com/image1.jpg"
  ]
}
```

**Response (201):**
```json
{
  "playlist": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "New Playlist",
    "itemUrls": [
      "https://example.com/video1.mp4",
      "https://example.com/image1.jpg"
    ],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Response (400):**
```json
{
  "error": "Validation failed",
  "details": [
    {
      "msg": "Each itemUrl must be a valid HTTP/HTTPS URL",
      "param": "itemUrls[0]"
    }
  ]
}
```

### Error Shape

All error responses follow this structure:

```json
{
  "error": "Error message",
  "details": [
    {
      "msg": "Validation error message",
      "param": "fieldName"
    }
  ]
}
```

Common HTTP status codes:
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (missing/invalid token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `500`: Internal Server Error

## 🔒 Validation & Security

### Validation

**Backend Validation:**
- **express-validator**: Used for request validation
  - Email format validation
  - Password presence checks
  - URL format validation (HTTP/HTTPS only)
  - Array length constraints (max 10 URLs)
  - MongoDB ID validation
  - Pagination limits (max 100 items per page)

**Frontend Validation:**
- HTML5 form validation (required fields, email format)
- Custom URL validation before submission
- Max 10 URLs enforcement
- Real-time error display

**Why express-validator?**
- Industry standard for Express.js
- Provides detailed error messages
- Easy to extend and maintain
- Separates validation logic from business logic

### Security

**Password Storage:**
- **bcryptjs**: Passwords are hashed with bcrypt (10 rounds)
- Never stored in plain text
- Salt is automatically generated

**Authentication:**
- **JWT (JSON Web Tokens)**: Stateless authentication
  - Token expires after 24 hours
  - Stored in localStorage (base64 encoded for basic obfuscation)
  - Sent in `Authorization: Bearer <token>` header

**HTTP Headers:**
- **Helmet.js**: Sets security headers
  - X-Content-Type-Options
  - X-Frame-Options
  - X-XSS-Protection
  - And more

**CORS:**
- Configured to allow frontend origin
- Can be restricted in production

**Input Sanitization:**
- Email normalization (lowercase, trim)
- String trimming on all inputs
- MongoDB injection prevention (using Mongoose)

**Role-Based Access Control (RBAC):**
- EDITOR+ role required for screen toggle operations
- All authenticated users can view screens/playlists
- Role checked via JWT token

**Why these choices?**
- **bcryptjs**: Industry standard, secure, and battle-tested
- **JWT**: Stateless, scalable, works well with SPAs
- **Helmet**: Easy security headers without manual configuration
- **Mongoose**: Built-in protection against NoSQL injection

## 📝 Decisions Log

### What Was Implemented

1. **Technology Stack**
   - Backend: Express.js + TypeScript + MongoDB (Mongoose)
   - Frontend: React + TypeScript + Vite
   - Authentication: JWT
   - Validation: express-validator

2. **State Management**
   - React Context API for authentication state
   - Local component state for UI state
   - Axios interceptors for token management

3. **Search Implementation**
   - Case-insensitive regex search on MongoDB
   - Indexed fields for performance
   - Client-side pagination

4. **Optimistic Updates**
   - Screens toggle uses optimistic updates with rollback on error
   - Improves perceived performance

### Trade-offs & What Was Skipped

1. **Password Reset Flow**
   - **Skipped**: Password reset functionality
   - **Reason**: Not in requirements, adds complexity
   - **Trade-off**: Users must be manually reset by admin

2. **Refresh Tokens**
   - **Skipped**: Refresh token mechanism
   - **Reason**: 24-hour token expiration sufficient for demo
   - **Trade-off**: Users must re-login after 24 hours

3. **Database Transactions**
   - **Skipped**: Multi-document transactions
   - **Reason**: Not needed for current use cases
   - **Trade-off**: Simpler code, but less atomicity

4. **Rate Limiting**
   - **Skipped**: API rate limiting
   - **Reason**: Not in requirements
   - **Trade-off**: Vulnerable to abuse in production

5. **Comprehensive Error Logging**
   - **Skipped**: Structured logging (Winston, Pino)
   - **Reason**: Console.log sufficient for demo
   - **Trade-off**: Less production-ready monitoring

6. **Unit Tests for Backend/Frontend**
   - **Skipped**: Comprehensive test suite
   - **Reason**: Focus on functionality, meeting room resolver has tests
   - **Trade-off**: Less confidence in changes

7. **Real-time Updates**
   - **Skipped**: WebSocket/SSE for real-time updates
   - **Reason**: Not in requirements
   - **Trade-off**: Users must refresh to see changes

8. **Advanced Search**
   - **Skipped**: Full-text search, filters, sorting options
   - **Reason**: Basic search sufficient
   - **Trade-off**: Simpler but less powerful

9. **Image/Video Upload**
   - **Skipped**: File upload functionality
   - **Reason**: Only URLs required
   - **Trade-off**: External hosting required

10. **Playlist Editing/Deletion**
    - **Skipped**: PUT/DELETE endpoints for playlists
    - **Reason**: Only creation required
    - **Trade-off**: Less CRUD completeness

## 🌱 Seed Script

### How to Execute

```bash
cd backend
pnpm seed
```

### What It Does

1. Connects to MongoDB
2. Clears existing data (optional - can be commented out)
3. Creates two users:
   - **ADMIN**: `admin@example.com` / `password123`
   - **EDITOR**: `editor@example.com` / `password123`
4. Creates 6 sample screens with various states
5. Creates 4 sample playlists with different item counts

### Seed Data

**Users:**
- admin@example.com (ADMIN role)
- editor@example.com (EDITOR role)
- Password for both: `password123`

**Screens:**
- Main Lobby Screen (active)
- Conference Room A (active)
- Conference Room B (inactive)
- Reception Area (active)
- Cafeteria Display (active)
- Warehouse Screen (inactive)

**Playlists:**
- Welcome Playlist (3 items)
- Product Showcase (2 items)
- Company News (5 items)
- Empty Playlist (0 items)

## 🧪 Test Plan

### Meeting Room Conflict Resolver

**Coverage:**
- ✅ No overlap scenarios
- ✅ Partial overlap with lower priority
- ✅ Partial overlap with equal priority
- ✅ Partial overlap with higher priority
- ✅ Full overlap scenarios
- ✅ Multiple overlaps (two or more)
- ✅ Edge cases (adjacent intervals)
- ✅ Different room IDs (should be ignored)
- ✅ Deterministic behavior

**Test Framework:** Jest + ts-jest

**Run Tests:**
```bash
cd meeting-room-resolver
pnpm test
```

### Backend API

**Coverage:**
- ✅ Authentication endpoint
- ✅ Screens GET with search/pagination
- ✅ Screens PUT toggle (with role check)
- ✅ Playlists GET with search/pagination
- ✅ Playlists POST with validation
- ✅ Error handling
- ✅ Input validation

**Not Covered:**
- ❌ Unit tests for individual functions
- ❌ Integration tests
- ❌ Load/stress testing
- ❌ Security penetration testing

### Frontend

**Coverage:**
- ✅ Login flow
- ✅ Screens page (search, pagination, toggle)
- ✅ Playlists page (form, list)
- ✅ Error handling
- ✅ Loading states
- ✅ Optimistic updates with rollback

**Not Covered:**
- ❌ Unit tests for components
- ❌ E2E tests (Cypress/Playwright)
- ❌ Accessibility audit (WCAG compliance)
- ❌ Cross-browser testing

### Manual Testing Checklist

**Authentication:**
- [x] Login with valid credentials
- [x] Login with invalid credentials
- [x] Token persistence on page refresh
- [x] Logout functionality

**Screens:**
- [x] Search functionality
- [x] Pagination
- [x] Toggle isActive (as EDITOR+)
- [x] Optimistic update with rollback

**Playlists:**
- [x] Create playlist with valid data
- [x] Create playlist with invalid URLs
- [x] Create playlist with >10 URLs
- [x] Search functionality
- [x] Pagination

## 📁 Project Structure

```
screens-playlists-system/
├── backend/
│   ├── src/
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth middleware
│   │   ├── scripts/         # Seed script
│   │   └── index.ts         # Server entry
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── context/         # React Context
│   │   ├── services/        # API client
│   │   └── main.tsx         # App entry
│   ├── package.json
│   └── vite.config.ts
├── meeting-room-resolver/
│   ├── src/
│   │   ├── index.ts         # Main function
│   │   └── index.test.ts    # Tests
│   ├── package.json
│   └── jest.config.js
├── env.example              # Environment variables template
├── package.json             # Root package.json
└── README.md
```

## 🎯 Quick Start

```bash
# 1. Install dependencies
cd backend && pnpm install
cd ../frontend && pnpm install
cd ../meeting-room-resolver && pnpm install

# 2. Set up environment
cp env.example backend/.env
# Edit backend/.env with your MongoDB URI

# 3. Seed database
cd backend && pnpm seed

# 4. Start backend (terminal 1)
cd backend && pnpm dev

# 5. Start frontend (terminal 2)
cd frontend && pnpm dev

# 6. Open browser
# Navigate to http://localhost:3000
# Login with: admin@example.com / password123
```

## 📄 License

ISC

