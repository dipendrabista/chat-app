# Gmail ID बाट User Add गर्ने Feature (Skype-style)

## Overview

Users लाई database मा save गर्ने र Gmail ID बाट directly add गर्ने feature (Skype जस्तै)।

## Features Implemented

### 1. Database Schema ✅

`prisma/schema.prisma` - Complete database schema:
- User model
- Chat model
- ChatParticipant model
- Message model

### 2. Database Client ✅

`lib/db.ts` - Database operations with fallback:
- `userDb.createOrUpdate()` - User create/update in database
- `userDb.getAll()` - Get all users from database
- `userDb.getByEmail()` - Get user by email
- Fallback to in-memory store if no database configured

### 3. Add User by Email API ✅

`app/api/users/add-by-email/route.ts`:
- POST `/api/users/add-by-email`
- Accepts email/Gmail ID
- Creates user in database if doesn't exist
- Returns user data

### 4. UI Updates ✅

**UserSelector & AddUsersToChat:**
- Search box मा Gmail ID type गर्न सकिन्छ
- Enter press गर्दा automatically user add हुन्छ
- "Press Enter to add by Gmail ID" hint देखाउँछ
- User automatically list मा add हुन्छ
- User auto-select हुन्छ

## How It Works

### Adding User by Gmail ID (Skype-style):

1. **UserSelector modal खोल्नुहोस्** (Plus icon click)
2. **Search box मा Gmail ID type गर्नुहोस्** (e.g., `dipendra@example.com`)
3. **Enter press गर्नुहोस्**
4. **User automatically add हुन्छ**:
   - Database मा create हुन्छ (if configured)
   - In-memory store मा add हुन्छ (if no DB)
   - User list मा add हुन्छ
   - User auto-select हुन्छ

### Database Storage:

- User login गर्दा automatically database मा save हुन्छ
- Gmail ID बाट add गर्दा database मा create हुन्छ
- सबै users database मा permanently store हुन्छन्

## Setup (Optional - Database)

### Option 1: With Database (Recommended for Production)

1. **Install Prisma:**
   ```bash
   npm install prisma @prisma/client
   ```

2. **Initialize Prisma:**
   ```bash
   npx prisma init
   ```

3. **Configure Database URL in `.env.local`:**
   ```env
   # PostgreSQL
   DATABASE_URL="postgresql://user:password@localhost:5432/chatapp?schema=public"
   
   # OR SQLite (Development)
   DATABASE_URL="file:./dev.db"
   ```

4. **Update `prisma/schema.prisma` datasource:**
   ```prisma
   datasource db {
     provider = "sqlite" // or "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

5. **Run migrations:**
   ```bash
   npx prisma migrate dev --name init
   ```

6. **Generate Prisma Client:**
   ```bash
   npx prisma generate
   ```

### Option 2: Without Database (Development)

- Works without database setup
- Uses in-memory store
- Users stored in memory (lost on restart)
- Gmail ID add feature still works

## UI Features

### UserSelector Component:

- Search box placeholder: "Search users or enter Gmail ID..."
- When user types email (@ symbol), hint shows: "Press Enter to add by Gmail ID"
- Enter press गर्दा user add हुन्छ
- User automatically list मा add हुन्छ
- User auto-select हुन्छ

### AddUsersToChat Component:

- Same functionality as UserSelector
- Search box मा Gmail ID type गर्न सकिन्छ
- Enter press गर्दा user add हुन्छ
- User automatically chat मा add गर्न selected हुन्छ

## Testing

### Without Database:

1. Plus icon click गर्नुहोस्
2. Search box मा Gmail ID type गर्नुहोस् (e.g., `friend@gmail.com`)
3. Enter press गर्नुहोस्
4. User add हुन्छ (in-memory store मा)
5. User list मा देखिन्छ
6. User auto-select हुन्छ

### With Database:

1. Database setup गर्नुहोस् (above steps)
2. Plus icon click गर्नुहोस्
3. Gmail ID type गर्नुहोस्
4. Enter press गर्नुहोस्
5. User database मा create हुन्छ
6. User permanently store हुन्छ

## Files Created/Updated

1. ✅ `prisma/schema.prisma` - Database schema
2. ✅ `lib/db.ts` - Database client with fallback
3. ✅ `app/api/users/add-by-email/route.ts` - Add user by email API
4. ✅ `components/chat/UserSelector.tsx` - Updated with Gmail ID add
5. ✅ `components/chat/AddUsersToChat.tsx` - Updated with Gmail ID add
6. ✅ `app/api/users/route.ts` - Updated to use database
7. ✅ `app/api/user/me/route.ts` - Updated to use database
8. ✅ `app/api/auth/[...nextauth]/route.ts` - Updated to use database
9. ✅ `package.json` - Added Prisma dependencies

## Important Notes

⚠️ **Database Setup:**
- Database setup optional छ (development लागि)
- Without database, in-memory store use हुन्छ
- Production मा database use गर्नुहोस्

✅ **Gmail ID Add Feature:**
- Works with or without database
- Enter press गर्दा user add हुन्छ
- User automatically list मा add हुन्छ

