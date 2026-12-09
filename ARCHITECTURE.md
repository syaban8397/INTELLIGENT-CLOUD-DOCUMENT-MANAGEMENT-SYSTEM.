# System Architecture - Intelligent Cloud Document Management System

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT (Browser)                                   │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                    NEXT.JS FRONTEND (localhost:3000)                │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │    │
│  │  │  Pages   │ │Components│ │  Hooks   │ │  Lib/    │ │  Types   │  │    │
│  │  │ (App     │ │  (UI)    │ │ (State)  │ │  Utils   │ │          │  │    │
│  │  │  Router) │ │          │ │          │ │          │ │          │  │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
                    ▼               ▼               ▼
        ┌──────────────────┐ ┌──────────────┐ ┌──────────────────┐
        │  SUPABASE AUTH   │ │SUPABASE DB   │ │ SUPABASE STORAGE │
        │  (Authentication)│ │ (PostgreSQL) │ │   (Files)        │
        │                  │ │              │ │                  │
        │ • Sign up/in     │ │ • Tables     │ │ • Buckets        │
        │ • Session mgmt   │ │ • RLS        │ │ • Policies       │
        │ • JWT tokens     │ │ • Functions  │ │ • Signed URLs    │
        │ • Role claims    │ │ • Triggers   │ │ • CDN            │
        └──────────────────┘ └──────────────┘ └──────────────────┘
                    │               │               │
                    └───────────────┼───────────────┘
                                    │
                                    ▼
                        ┌──────────────────────┐
                        │  SUPABASE EDGE       │
                        │  FUNCTIONS (Deno)    │
                        │                      │
                        │ • Classification     │
                        │ • Metadata extract   │
                        │ • Share processing   │
                        │ • Background jobs    │
                        └──────────────────────┘
                                    │
                                    ▼
                        ┌──────────────────────┐
                        │  SUPABASE REALTIME   │
                        │  (WebSocket)         │
                        │                      │
                        │ • Activity updates   │
                        │ • Document changes   │
                        │ • Dashboard sync     │
                        └──────────────────────┘
```

## 2. Technology Stack Details

### Frontend Layer
| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Framework | Next.js | 14+ (App Router) | React framework with SSR/SSG |
| Language | TypeScript | 5+ | Type safety |
| Styling | Tailwind CSS | 3+ | Utility-first CSS |
| UI Components | Custom + Headless UI | - | Accessible components |
| Charts | Recharts | 2+ | Data visualization |
| State | React Query / SWR | - | Server state management |
| Forms | React Hook Form + Zod | - | Form validation |
| HTTP Client | Supabase JS Client | 2+ | Backend communication |

### Backend Layer (Supabase)
| Service | Technology | Purpose |
|---------|------------|---------|
| Database | PostgreSQL 15+ | Relational data storage |
| Auth | GoTrue (Supabase Auth) | Authentication & authorization |
| Storage | S3-compatible (Supabase Storage) | File storage |
| Edge Functions | Deno (TypeScript) | Serverless compute |
| Realtime | Elixir/Phoenix Channels | WebSocket subscriptions |
| API | PostgREST | Auto-generated REST API |

### Development Tools
| Tool | Purpose |
|------|---------|
| Git | Version control |
| GitHub | Remote repository |
| Cursor | IDE |
| Supabase CLI | Local development & deployment |
| ESLint + Prettier | Code quality |
| TypeScript | Static analysis |

## 3. Data Flow Patterns

### 3.1 Authentication Flow
```
User → Login Page → Supabase Auth → JWT + Session → Protected Routes
                    ↓
            Set auth cookie (HttpOnly)
                    ↓
            Middleware validates session
                    ↓
            Redirect if unauthorized
```

### 3.2 Document Upload Flow
```
User → Upload Form → Validate (client) → Supabase Storage (signed URL)
                                          ↓
                              Insert document metadata (DB)
                                          ↓
                              Trigger Edge Function (classification)
                                          ↓
                              Update document with category recommendation
                                          ↓
                              Log activity
```

### 3.3 Document Access Flow
```
User → Request Document → Check Permissions (RLS) → Generate Signed URL
                                                          ↓
                                                    Return URL to client
                                                          ↓
                                                    Client fetches file
```

### 3.4 Real-time Updates
```
Database Change → Postgres WAL → Realtime Server → WebSocket → Client UI Update
     (INSERT/UPDATE/DELETE)                    (Subscribed channels)
```

## 4. Security Architecture

### 4.1 Authentication Security
- JWT tokens with short expiry (1 hour)
- Refresh token rotation
- HttpOnly, Secure, SameSite cookies
- Email verification required
- Password strength enforcement

### 4.2 Authorization Security
- Row Level Security (RLS) on ALL tables
- Policies based on `auth.uid()` and user roles
- Storage policies for file-level access
- No client-side role checks only

### 4.3 Data Protection
- Service role key ONLY in Edge Functions (server-side)
- Anon key for frontend (limited by RLS)
- Signed URLs with expiry for private files
- Input validation on client AND server
- SQL injection prevention via parameterized queries

### 4.4 Network Security
- HTTPS enforced
- CORS configured for localhost only (dev)
- CSP headers via Next.js
- Rate limiting via Supabase

## 5. Database Architecture

### 5.1 Connection Management
- Supabase connection pooling (PgBouncer)
- Client uses HTTP API (PostgREST) not direct PG connection
- Edge Functions can use direct PG connection

### 5.2 Migration Strategy
- Versioned SQL migrations in `/supabase/migrations`
- Applied via Supabase CLI
- Reversible where possible
- Seeded data for default categories

## 6. Edge Functions Architecture

### 6.1 Function: document-classification
```
Trigger: Document insert (via DB trigger or direct call)
Input: { documentId, filePath, mimeType }
Process:
  1. Download file from Storage
  2. Extract text (PDF, DOCX, TXT)
  3. Keyword matching against category definitions
  4. Return top 3 category recommendations with confidence
Output: { recommendations: [{ categoryId, confidence }] }
```

### 6.2 Function: metadata-extraction
```
Trigger: Document insert
Input: { documentId, filePath, mimeType }
Process:
  1. Extract metadata (pages, dimensions, author, created date)
  2. Update document record
Output: { metadata: {...} }
```

### 6.3 Function: share-processing
```
Trigger: Share creation
Input: { shareId, documentId, targetUserId, permissions, expiresAt }
Process:
  1. Create document_permissions record
  2. Send notification (future)
  3. Log activity
Output: { success: boolean }
```

## 7. Storage Architecture

### 7.1 Bucket Structure
```
documents/
  ├── {userId}/
  │     ├── {folderId}/
  │     │     ├── {documentId}_v1.{ext}
  │     │     ├── {documentId}_v2.{ext}
  │     │     └── ...
  │     └── ...
  └── shared/
        └── {shareId}/
              └── {documentId}_v{version}.{ext}
```

### 7.2 Access Control
- Private bucket (not public)
- RLS-equivalent policies on Storage
- Signed URLs for all access
- Version files retained per document_versions table

## 8. Scalability Considerations

### 8.1 Current Design Limits
- Supabase Free Tier: 500MB DB, 1GB Storage, 2 Edge Function invocations/sec
- Suitable for development/small team (< 50 users)
- Pagination prevents large dataset loads

### 8.2 Future Scaling Path
- Upgrade Supabase plan for more resources
- Add read replicas for heavy read workloads
- Implement caching layer (Redis) for dashboard stats
- Move classification to dedicated ML service
- Add CDN for global file distribution

## 9. Deployment Architecture

### 9.1 Development
```
Local: Next.js (localhost:3000)
       ↓
Supabase Cloud: Auth, DB, Storage, Edge Functions, Realtime
```

### 9.2 Production (Future)
```
Vercel/Netlify: Next.js (production domain)
       ↓
Supabase Cloud: Auth, DB, Storage, Edge Functions, Realtime
       ↓
Custom Domain + SSL
```

## 10. Monitoring & Observability

### 10.1 Client-side
- React error boundaries
- Console error tracking
- Performance marks (Web Vitals)

### 10.2 Server-side (Supabase)
- Dashboard metrics (API latency, errors, bandwidth)
- Edge Function logs
- Database query performance
- Storage usage

### 10.3 Application-level
- Activity logs as audit trail
- Custom events for business metrics