# Auth System API

A Node.js + Express.js REST API for secure user authentication, profile management, email verification, password reset, account deletion, and OAuth login via Google.

The system uses Redis and BullMQ for message queues and repeatable/background jobs, Redis also handles refresh token management and caching, Multer for file uploads, Nodemailer for email delivery, Express Validator for request validation, and Winston for logging, ensuring scalability, security, and reliability.

---

## Features

- 🔐 **Authentication**

  - Register new users with profile image upload
  - Verify email via token
  - Login with JWT
  - Refresh access tokens
  - Reset forgotten passwords via email
  - Logout (single device / all devices)

- 🌐 **OAuth**

  - Google login using OAuth 2.0

- 👤 **User Profile**

  - Fetch profile details
  - Update profile (including profile picture)
  - Change password
  - Delete account

- ⚡ **Redis Integration**
  - Stores active sessions
  - Manages token revocation for secure logout
  - Caches frequently accessed data
  - Handles background jobs with BullMQ

---

## Tech Stack

- Backend : Node.js, Express.js
- Database : PostgreSQL with Prisma ORM
- Auth : JWT, Google OAuth 2.0
- Cache/Queue : Redis, BullMQ
- File Uploads : Multer
- Email : Nodemailer
- Validation : Express Validator
- Logging : Winston
- Documentation : Swagger (OpenAPI 3.1)

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v16 or higher
- [PostgreSQL](https://www.postgresql.org/) installed and running
- [Redis](https://redis.io/) installed and running
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### Installation

```bash
# Clone the repository
git clone https://github.com/omarwaleed7/Auth-System-API.git
cd Auth-System-API

# Install dependencies
npm install

# Create environment configuration
cp .env.example .env

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev
```

### Environment Variables

Set these values inside `.env`:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/auth_system"

# Redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

# JWT
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRATION_TIME=900
JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_REFRESH_EXPIRATION_TIME=604800

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/oauth/google/callback

# Frontend URL (for email verification & password reset)
FRONTEND_URL=http://localhost:3000

# Email Verification
EMAIL_VERIFICATION_TIME=3600
```

---

## Running the Project

```bash
# Start in development
npm run dev

# Start in production
npm start
```

Server will run at:
👉 `http://localhost:3000/api`

---

## API Documentation

Swagger UI is available online at:  
👉 [SwaggerHub - Auth System](https://app.swaggerhub.com/apis/OMARWALEED750/Auth-System/1.0.0-oas3.1)

---

## API Endpoints

### 🔐 Authentication

- `POST /auth/register` → Register a new user
- `GET /auth/verify-email` → Verify email with token
- `POST /auth/login` → User login
- `POST /auth/refresh-access-token` → Refresh JWT access token
- `POST /auth/request-password-reset` → Request password reset
- `POST /auth/reset-password` → Reset password
- `POST /auth/logout` → Logout from current device
- `POST /auth/logout-all` → Logout from all devices

### 🌐 Google OAuth

- `GET /oauth/google` → Redirect to Google login
- `GET /oauth/google/callback` → Handle Google OAuth callback

### 👤 User Profile

- `GET /user/profile` → Get user profile
- `PATCH /user/profile` → Update user profile
- `PATCH /user/change-password` → Change password
- `POST /user/delete-account` → Delete account

---

## Project Structure

```bash
.
├── prisma/                # Prisma schema & migrations
├── src/                   # Application source code
│   ├── app.js             # Express app entry
│   ├── config/            # Configuration (Prisma, Redis)
│   ├── controllers/       # Route handlers (business logic)
│   ├── routes/            # API route definitions
│   ├── middlewares/       # Custom Express middlewares
│   ├── validators/        # Request validation rules
│   ├── utils/             # Helper / utility functions
│   ├── queues/            # BullMQ queues
│   ├── jobs/              # Job schedulers
│   ├── workers/           # Background workers
│   └── generated/         # Auto-generated Prisma client
├── uploads/               # Uploaded user files
├── logs/                  # Winston log files
├── .env.example           # Environment variable template
└── package.json
```

---

## Scripts

```bash
npm run dev         # Run in development with nodemon
npm start           # Run in production
npx prisma studio   # Open Prisma database GUI
npx prisma migrate  # Run database migrations
```

---

## Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m "Add amazing feature"`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a pull request
