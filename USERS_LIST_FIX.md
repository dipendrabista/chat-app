# Users List Fix - दुई Users ले Login गरेपछि एक अर्कालाई देख्ने

## Problem

दुई users ले login गरेर (punojbista55@gmail.com र dipendrabista@whitehatengineering.com) दुई tabs मा login गरेको छ, तर एक user ले अर्को user लाई add गर्ने list मा देखाउँदैन।

## Solution

### 1. Users Store Created ✅

`lib/users-store.ts` - यो file मा logged-in users store गर्ने system create गरेको छु:
- In-memory store for logged-in users
- `addUser()` - User add गर्ने
- `getAllUsers()` - सबै users लिस्ट पाउने
- Current user exclude गर्छ

### 2. API Routes Updated ✅

**`app/api/user/me/route.ts`:**
- User fetch गर्दा users store मा add गर्छ

**`app/api/users/route.ts`:**
- Users store बाट logged-in users fetch गर्छ
- Current user exclude गर्छ

### 3. NextAuth Callback Updated ✅

**`app/api/auth/[...nextauth]/route.ts`:**
- User login गर्दा automatically users store मा add हुन्छ
- Session callback र JWT callback दुबैमा store गर्छ

### 4. Hooks Updated ✅

**`hooks/useUser.ts`:**
- User fetch गर्दा users store मा add गर्छ

**`app/page.tsx`:**
- Current user store गर्छ users store मा

## How It Works

1. **User 1 Login:**
   - punojbista55@gmail.com login गर्छ
   - NextAuth callback मा users store मा add हुन्छ
   - `/api/user/me` call गर्दा users store मा add हुन्छ

2. **User 2 Login:**
   - dipendrabista@whitehatengineering.com login गर्छ
   - NextAuth callback मा users store मा add हुन्छ
   - `/api/user/me` call गर्दा users store मा add हुन्छ

3. **User List Fetch:**
   - `/api/users` call गर्दा
   - Users store बाट सबै logged-in users fetch गर्छ
   - Current user exclude गर्छ
   - दुबै users देखाउँछ

## Testing

1. **Tab 1:**
   - punojbista55@gmail.com ले login गर्नुहोस्
   - Wait for login to complete

2. **Tab 2:**
   - dipendrabista@whitehatengineering.com ले login गर्नुहोस्
   - Wait for login to complete

3. **Tab 1:**
   - Plus icon click गर्नुहोस् (New Chat)
   - UserSelector modal खुल्छ
   - dipendrabista@whitehatengineering.com देखिनुपर्छ

4. **Tab 2:**
   - Plus icon click गर्नुहोस्
   - punojbista55@gmail.com देखिनुपर्छ

## Important Notes

⚠️ **In-Memory Store Limitation:**
- Current implementation uses in-memory store
- Server restart गर्दा users clear हुन्छ
- Production मा database use गर्नुहोस् (PostgreSQL, MongoDB, etc.)

✅ **For Development:**
- In-memory store works fine
- दुई users login गरेपछि एक अर्कालाई देख्नुपर्छ

## If Still Not Working

1. **Check Browser Console:**
   - `/api/users` call गर्दा कुन users return भएको छ
   - Users store मा users add भएको छ कि छैन

2. **Verify Users Store:**
   - दुबै users login भएको छ नि
   - `/api/user/me` call गरेको छ नि

3. **Restart Dev Server:**
   - In-memory store clear हुन्छ
   - दुबै users फेरि login गर्नुहोस्

4. **Clear Browser Cache:**
   - Browser cache clear गरेर try गर्नुहोस्

