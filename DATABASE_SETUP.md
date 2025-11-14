# Database Setup Guide

## Overview

Users लाई database मा save गर्ने र Gmail ID बाट directly add गर्ने feature (Skype जस्तै)।

## Database Options

### Option 1: PostgreSQL (Recommended for Production)

### Option 2: SQLite (Easy for Development)

## Setup Steps

### Step 1: Install Prisma

```bash
npm install prisma @prisma/client
```

### Step 2: Initialize Prisma

```bash
npx prisma init
```

### Step 3: Configure Database URL

**For PostgreSQL:**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/chatapp?schema=public"
```

**For SQLite (Development):**
```env
DATABASE_URL="file:./dev.db"
```

Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "sqlite" // or "postgresql"
  url      = env("DATABASE_URL")
}
```

### Step 4: Run Migrations

```bash
npx prisma migrate dev --name init
```

### Step 5: Generate Prisma Client

```bash
npx prisma generate
```

## Features Implemented

### 1. Database Schema ✅

`prisma/schema.prisma` - Complete schema with:
- User model
- Chat model
- ChatParticipant model
- Message model

### 2. Database Client ✅

`lib/db.ts` - Database operations:
- `userDb.createOrUpdate()` - User create/update
- `userDb.getAll()` - Get all users
- `userDb.getByEmail()` - Get user by email
- Fallback to in-memory store if no DB configured

### 3. Add User by Email API ✅

`app/api/users/add-by-email/route.ts`:
- POST `/api/users/add-by-email`
- Accepts email/Gmail ID
- Creates user if doesn't exist
- Returns user data

### 4. UI Updates ✅

**UserSelector & AddUsersToChat:**
- Search box मा Gmail ID type गर्न सकिन्छ
- Enter press गर्दा automatically user add हुन्छ
- "Press Enter to add by Gmail ID" hint देखाउँछ

## How It Works

### Adding User by Gmail ID (Skype-style):

1. **UserSelector modal खोल्नुहोस्**
2. **Search box मा Gmail ID type गर्नुहोस्** (e.g., `dipendra@example.com`)
3. **Enter press गर्नुहोस्**
4. **User automatically add हुन्छ** (database मा save हुन्छ)
5. **User auto-select हुन्छ**

### Database Storage:

- User login गर्दा automatically database मा save हुन्छ
- Gmail ID बाट add गर्दा database मा create हुन्छ
- सबै users database मा store हुन्छन्

## Environment Variables

Add to `.env.local`:

```env
# Database URL
DATABASE_URL="postgresql://user:password@localhost:5432/chatapp?schema=public"
# OR for SQLite (development):
# DATABASE_URL="file:./dev.db"
```

## Migration Commands

```bash
# Create migration
npx prisma migrate dev --name add_users

# Apply migrations
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# View database (Prisma Studio)
npx prisma studio
```

## Fallback Behavior

If database is not configured:
- Uses in-memory store (current behavior)
- Works without database setup
- Users stored in memory (lost on restart)

## Production Setup

For production:
1. Use PostgreSQL or similar
2. Set `DATABASE_URL` in environment
3. Run migrations: `npx prisma migrate deploy`
4. Generate client: `npx prisma generate`

## Testing

1. **Without Database:**
   - Works with in-memory store
   - Users stored in memory

2. **With Database:**
   - Install Prisma: `npm install prisma @prisma/client`
   - Setup database URL
   - Run migrations: `npx prisma migrate dev`
   - Users stored in database permanently

