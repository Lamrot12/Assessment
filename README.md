# Inventory Management System

A fullstack web application for user and product management with inventory tracking capabilities. Built with React, Tailwind CSS, Node.js, Express, and SQLite.

## Features

- **User Registration**: Capture user email and full name with validation
- **Product Registration**: Register products with SKU, name, price, and initial quantity
- **Inventory Management**: Increase or decrease product stock with validation to prevent negative stock
- **Product Dashboard**: View all products with SKU, current quantity, and last update timestamp
- **Transaction Ledger**: Paginated list of all historical stock changes

## Tech Stack

### Frontend
- React 18
- Tailwind CSS
- Vite
- Axios

### Backend
- Node.js
- Express.js
- SQLite3
- CORS

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

For development with auto-reload:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the frontend development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Usage

1. Start both the backend and frontend servers as described above
2. Open your browser and navigate to `http://localhost:3000`
3. Use the navigation tabs to:
   - **Users**: Register new users and view registered users
   - **Add Product**: Register new products with SKU, name, price, and quantity
   - **Dashboard**: View all products and manage inventory (increase/decrease stock)
   - **Transactions**: View the complete transaction ledger with pagination

## API Endpoints

### Users
- `POST /api/users` - Register a new user
  - Body: `{ email, full_name }`
- `GET /api/users` - Get all users

### Products
- `POST /api/products` - Register a new product
  - Body: `{ sku, name, price, quantity }`
- `GET /api/products` - Get all products (dashboard)
- `GET /api/products/:id` - Get a single product
- `PATCH /api/products/:id/quantity` - Update product quantity
  - Body: `{ operation: 'increase'|'decrease', change: number }`

### Transactions
- `GET /api/transactions?page=1&limit=10` - Get paginated transaction ledger
- `GET /api/products/:id/transactions` - Get transactions for a specific product

## Database Schema

### Users Table
- `id` (INTEGER, PRIMARY KEY, AUTOINCREMENT)
- `email` (TEXT, UNIQUE, NOT NULL)
- `full_name` (TEXT, NOT NULL)
- `created_at` (DATETIME, DEFAULT CURRENT_TIMESTAMP)

### Products Table
- `id` (INTEGER, PRIMARY KEY, AUTOINCREMENT)
- `sku` (TEXT, UNIQUE, NOT NULL)
- `name` (TEXT, NOT NULL)
- `price` (REAL, NOT NULL)
- `quantity` (INTEGER, NOT NULL, DEFAULT 0)
- `last_updated` (DATETIME, DEFAULT CURRENT_TIMESTAMP)
- `created_at` (DATETIME, DEFAULT CURRENT_TIMESTAMP)

### Transactions Table
- `id` (INTEGER, PRIMARY KEY, AUTOINCREMENT)
- `product_id` (INTEGER, NOT NULL, FOREIGN KEY)
- `change_type` (TEXT, NOT NULL) - 'INCREASE', 'DECREASE', or 'INITIAL'
- `quantity_change` (INTEGER, NOT NULL)
- `previous_quantity` (INTEGER, NOT NULL)
- `new_quantity` (INTEGER, NOT NULL)
- `timestamp` (DATETIME, DEFAULT CURRENT_TIMESTAMP)

## Validation

### Server-side Validation
- Email format validation
- Full name minimum length (2 characters)
- SKU uniqueness and non-empty
- Product name minimum length (2 characters)
- Price must be non-negative number
- Quantity must be non-negative integer
- Stock cannot decrease below zero

### Frontend Error Handling
- Display validation errors from backend
- User-friendly error messages
- Success notifications for successful operations
- Loading states for async operations

## Project Structure

```
assesment/
├── backend/
│   ├── package.json
│   ├── server.js
│   └── inventory.db (SQLite database file, created on first run)
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── index.css
│       ├── App.jsx
│       └── components/
│           ├── UserRegistration.jsx
│           ├── ProductRegistration.jsx
│           ├── ProductDashboard.jsx
│           └── TransactionLedger.jsx
└── README.md
```

## Environment Variables

No environment variables are required for this project. The backend uses default configurations:
- Port: 5000 (can be overridden with `PORT` environment variable)
- Database: `inventory.db` (SQLite file in backend directory)

## Building for Production

### Frontend
```bash
cd frontend
npm run build
```

The built files will be in the `frontend/dist` directory.

### Backend
The backend is production-ready as-is. For production deployment:
1. Set the `PORT` environment variable
2. Ensure the `inventory.db` file has proper permissions
3. Consider using a process manager like PM2

## Security Considerations

- CORS is enabled for development (restrict origins in production)
- Input validation on all endpoints
- SQL injection prevention through parameterized queries
- Email uniqueness enforced at database level
- Stock cannot go below zero (business logic validation)

## Future Improvements

With more time, the following could be implemented:
- User authentication and authorization
- More comprehensive error logging
- Unit and integration tests
- Docker containerization
- CI/CD pipeline
- More advanced search and filtering
- Export functionality for transactions
- Real-time updates using WebSockets
- Role-based access control
- Audit logging for all operations
  Image of the website 
<img width="1280" height="731" alt="image" src="https://github.com/user-attachments/assets/58443e95-04ff-4247-a0f0-37b0a8a57e4d" />
