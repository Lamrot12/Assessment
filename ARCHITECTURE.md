# Architecture Documentation

## Overview

This inventory management system follows a classic client-server architecture with a RESTful API backend and a React-based frontend. The application is designed to be minimal yet functional, demonstrating core fullstack development principles.

## System Architecture

```
┌─────────────────┐         HTTP/REST         ┌─────────────────┐
│                 │ ◄──────────────────────► │                 │
│   React Frontend│                           │  Express Backend│
│   (Port 3000)   │                           │   (Port 5000)   │
│                 │                           │                 │
└─────────────────┘                           └────────┬────────┘
                                                       │
                                                       │
                                                       ▼
                                                 ┌──────────┐
                                                 │  SQLite  │
                                                 │ Database │
                                                 └──────────┘
```

## API Design

### RESTful Principles

The API follows REST conventions:
- **Resource-based URLs**: Each endpoint represents a resource (users, products, transactions)
- **HTTP methods**: Proper use of GET, POST, PATCH, DELETE
- **Status codes**: Appropriate HTTP status codes for different scenarios
- **JSON format**: All requests and responses use JSON

### Endpoint Structure

#### Users Resource
- `POST /api/users` - Create a new user
- `GET /api/users` - List all users

#### Products Resource
- `POST /api/products` - Create a new product
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get specific product
- `PATCH /api/products/:id/quantity` - Update product quantity

#### Transactions Resource
- `GET /api/transactions` - List all transactions (paginated)
- `GET /api/products/:id/transactions` - List transactions for specific product

### Design Decisions

1. **Nested routes for related resources**: `/api/products/:id/transactions` provides a logical hierarchy
2. **Separate quantity update endpoint**: Using PATCH on a nested route (`/quantity`) rather than updating the entire product
3. **Pagination on transactions**: Transactions can grow large, so pagination is essential
4. **Consistent error responses**: All errors return JSON with an `error` field

## Database Schema

### Schema Design Principles

1. **Normalization**: Data is normalized to avoid redundancy
2. **Foreign keys**: Relationships enforced at database level
3. **Timestamps**: Automatic tracking of creation and update times
4. **Constraints**: UNIQUE and NOT NULL constraints for data integrity

### Tables

#### Users
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

**Design choices**:
- `email` is UNIQUE to prevent duplicate registrations
- `created_at` automatically tracks when user was registered
- Simple schema focused on requirements

#### Products
```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

**Design choices**:
- `sku` is UNIQUE as it's the business identifier
- `price` uses REAL type for decimal values
- `quantity` defaults to 0
- Both `created_at` and `last_updated` for tracking
- `last_updated` is modified on quantity changes

#### Transactions
```sql
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  change_type TEXT NOT NULL,
  quantity_change INTEGER NOT NULL,
  previous_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id)
)
```

**Design choices**:
- SKU retrieved via JOIN with products table to maintain data normalization
- Stores both `previous_quantity` and `new_quantity` for complete audit trail
- `quantity_change` can be positive or negative
- `change_type` categorizes operations (INCREASE, DECREASE, INITIAL)
- Foreign key to products ensures referential integrity

### Trade-offs

**Why SQLite?**
- **Pros**: Zero configuration, file-based, perfect for development and small applications, no separate database server needed
- **Cons**: Not suitable for high-concurrency production scenarios, limited write concurrency
- **Decision**: Chosen for simplicity and meeting the assignment requirements

## Frontend Architecture

### Component Structure

```
App
├── UserRegistration
├── ProductRegistration
├── ProductDashboard
└── TransactionLedger
```

### State Management

**Approach**: Component-level state with React hooks

**Rationale**:
- Application is small enough that complex state management (Redux, Context) is unnecessary
- Each component manages its own state
- Parent component (App) manages navigation state
- Props used for callbacks (refresh triggers)

**Trade-offs**:
- **Pros**: Simple, easy to understand, minimal boilerplate
- **Cons**: Prop drilling if app grows, no global state

### Data Fetching

**Approach**: Axios with direct API calls in components

**Rationale**:
- Simple and straightforward for this scale
- Axios provides better error handling than fetch
- Each component fetches its own data on mount

**Trade-offs**:
- **Pros**: No additional libraries, explicit data flow
- **Cons**: No caching, potential for duplicate requests, no loading states shared across components

### Styling

**Approach**: Tailwind CSS utility classes

**Rationale**:
- Rapid development without writing custom CSS
- Consistent design system
- Responsive design built-in
- Small bundle size with JIT compiler

**Trade-offs**:
- **Pros**: Fast development, consistent styling, responsive by default
- **Cons**: HTML can get verbose with many classes, learning curve for utility-first approach

## Backend Architecture

### Server Structure

**Approach**: Single-file server with inline route definitions

**Rationale**:
- Small application doesn't need complex routing
- Easy to understand and maintain
- All logic in one place for simplicity

**Trade-offs**:
- **Pros**: Simple, easy to navigate, minimal boilerplate
- **Cons**: Doesn't scale well, harder to test individual routes

### Database Access

**Approach**: Direct sqlite3 library with callback-based queries

**Rationale**:
- Native SQLite driver, no ORM overhead
- Direct SQL gives full control
- Simple for this use case

**Trade-offs**:
- **Pros**: No ORM learning curve, full SQL control, lightweight
- **Cons**: Manual query writing, potential for SQL injection if not careful (mitigated with parameterized queries)

### Middleware Stack

1. **CORS**: Enables cross-origin requests from frontend
2. **body-parser**: Parses JSON and URL-encoded bodies
3. **Error handler**: Catches and formats errors

### Validation Strategy

**Two-layer validation**:
1. **Backend validation**: Server-side checks before database operations
2. **Frontend validation**: User input validation for immediate feedback

**Validation types**:
- Format validation (email regex)
- Business logic validation (quantity >= 0)
- Constraint validation (unique email/SKU)

## Technical Trade-offs

### 1. Monolithic vs Microservices

**Decision**: Monolithic architecture

**Rationale**:
- Application is small and focused
- Single codebase easier to develop and deploy
- No need for inter-service communication overhead

**Trade-off**: Harder to scale individual components, but not a concern at this scale

### 2. SQL vs NoSQL

**Decision**: SQL (SQLite)

**Rationale**:
- Relational data model fits the requirements
- Strong consistency and ACID guarantees
- Well-understood query language

**Trade-off**: Less flexible schema changes, but schema is stable

### 3. REST vs GraphQL

**Decision**: REST

**Rationale**:
- Standard, well-understood
- Simple caching with HTTP
- Easy to debug with standard tools
- Meets all requirements without over-engineering

**Trade-off**: Over-fetching/under-fetching data, but endpoints are designed to return appropriate data

### 4. Client-side vs Server-side Rendering

**Decision**: Client-side rendering (React)

**Rationale**:
- Modern, interactive UI
- Better user experience for single-page application
- Easier state management

**Trade-off**: Initial load time, SEO not a concern for this internal tool

### 5. Authentication

**Decision**: No authentication (current implementation)

**Rationale**:
- Not in requirements
- Keeps implementation simple
- Focus on core functionality

**Trade-off**: No security, but acceptable for assignment scope

## Security Considerations

### Current Implementation

1. **SQL Injection Prevention**: All queries use parameterized statements
2. **Input Validation**: Server-side validation on all inputs
3. **CORS**: Enabled for development (should be restricted in production)
4. **Error Messages**: Generic error messages to avoid information leakage

### Production Recommendations

1. **Authentication**: Add JWT or session-based authentication
2. **Authorization**: Role-based access control
3. **HTTPS**: Enable TLS for all communications
4. **Rate Limiting**: Prevent API abuse
5. **Input Sanitization**: Additional sanitization beyond validation
6. **CORS**: Restrict to specific origins
7. **Environment Variables**: Sensitive data in environment variables
8. **Logging**: Structured logging for security events

## Scalability Considerations

### Current Limitations

1. **SQLite**: Not suitable for high-concurrency writes
2. **Single server**: No horizontal scaling
3. **No caching**: Every request hits the database
4. **No CDN**: Static assets served from app server

### Scaling Strategies

With more time, the following could be implemented:

1. **Database Migration**:
   - Move to PostgreSQL or MySQL for better concurrency
   - Implement connection pooling
   - Add read replicas for queries

2. **Caching Layer**:
   - Redis for frequently accessed data
   - Cache product listings
   - Cache transaction counts

3. **Load Balancing**:
   - Multiple app instances behind a load balancer
   - Session storage in Redis or database

4. **API Optimization**:
   - Implement pagination for all list endpoints
   - Add field selection (GraphQL-like)
   - Batch operations support

5. **Frontend Optimization**:
   - Code splitting
   - Lazy loading
   - Service worker for offline support

## Testing Strategy

### Current State

No automated tests implemented (time constraint)

### Recommended Testing

1. **Backend Testing**:
   - Unit tests for validation functions
   - Integration tests for API endpoints
   - Database migration tests

2. **Frontend Testing**:
   - Component tests with React Testing Library
   - Integration tests for user flows
   - E2E tests with Playwright or Cypress

3. **API Testing**:
   - Contract testing
   - Load testing with k6 or Artillery

## Deployment Considerations

### Development

- Frontend: Vite dev server with HMR
- Backend: Node.js with nodemon for auto-reload
- Database: SQLite file in backend directory

### Production Recommendations

1. **Frontend**:
   - Build static files with `npm run build`
   - Serve with nginx or CDN
   - Enable gzip compression

2. **Backend**:
   - Use process manager (PM2)
   - Enable clustering for multi-core utilization
   - Implement health check endpoint

3. **Database**:
   - Migrate to PostgreSQL for production
   - Regular backups
   - Connection pooling

4. **Infrastructure**:
   - Docker containerization
   - CI/CD pipeline
   - Environment-specific configurations
   - Monitoring and logging (e.g., Prometheus, Grafana)

## Performance Considerations

### Current Performance

- SQLite: Fast for read operations, limited write concurrency
- React: Fast initial load with Vite, efficient updates with virtual DOM
- API: Minimal latency, no complex queries

### Optimization Opportunities

1. **Database**:
   - Add indexes on frequently queried columns (sku, email)
   - Optimize transaction queries with proper indexes
   - Consider connection pooling

2. **API**:
   - Implement response compression
   - Add caching headers
   - Optimize N+1 query problems

3. **Frontend**:
   - Implement virtual scrolling for large lists
   - Lazy load components
   - Optimize bundle size

## Conclusion

This architecture prioritizes simplicity and rapid development while maintaining clean code principles. The system is designed to be easily extensible for future enhancements while meeting all current requirements.
