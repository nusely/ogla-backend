# Backend Setup Instructions

## Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Supabase account and project

## Installation

1. Install dependencies:
```bash
cd backend
npm install
```

2. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
   - `SUPABASE_URL`: Your Supabase project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key
   - `JWT_SECRET`: A strong secret key for JWT tokens
   - `EMAIL_*`: Email configuration for sending verification/reset emails
   - `FRONTEND_URL`: Your frontend URL (for CORS and email links)

## Running the Server

### Development (with auto-reload):
```bash
npm run dev
```

### Production:
```bash
npm start
```

The server will run on `http://localhost:5000` by default.

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Login user
- `GET /profile` - Get current user profile (authenticated)
- `PUT /profile` - Update user profile (authenticated)
- `POST /verify-email` - Verify email with token
- `POST /resend-verification` - Resend verification email
- `POST /forgot-password` - Request password reset
- `POST /reset-password` - Reset password with token
- `POST /change-password` - Change password (authenticated)

### Products (`/api/products`)
- `GET /` - Get all products (with filters)
- `GET /:slug` - Get product by slug
- `GET /featured/all` - Get featured products

### Requests (`/api/requests`)
- `POST /` - Create new request/invoice
- `GET /my-requests` - Get user's requests (authenticated)
- `GET /:id` - Get request by ID (authenticated)

### Brands (`/api/brands`)
- `GET /` - Get all brands
- `GET /:slug` - Get brand by slug

### Categories (`/api/categories`)
- `GET /` - Get all categories
- `GET /:slug` - Get category by slug

## Database Schema

Make sure your Supabase database has the following tables:
- `users` - User accounts
- `products` - Product catalog
- `brands` - Brand information
- `categories` - Product categories
- `requests` - Customer requests/invoices

See `database-schema.md` in the root directory for detailed schema.

## Notes

- All routes use `/api` prefix
- Authentication uses JWT tokens (Bearer token in Authorization header)
- Passwords are hashed using bcrypt (12 rounds)
- Email verification and password reset tokens expire after 24h and 1h respectively

