# User Add गर्ने तरिका (How to Add Users to Chat)

## Overview

एक user ले अर्को user लाई chat मा add गर्न सक्नुपर्छ। यो guide मा setup गर्ने तरिका छ।

## Implementation

### 1. UserSelector Component ✅

`components/chat/UserSelector.tsx` - यो component create गरेको छु जसले:
- सबै available users देखाउँछ
- User search गर्न सकिन्छ
- Multiple users select गर्न सकिन्छ
- "Create Chat" button ले chat create गर्छ

### 2. Users API ✅

`app/api/users/route.ts` - यो API:
- सबै users लिस्ट return गर्छ (current user बाहेक)
- Mock users र real logged-in users combine गर्छ

### 3. Chat Creation ✅

`app/api/chat/route.ts` - यो API:
- POST method ले new chat create गर्छ
- Multiple users add गर्न सकिन्छ

## How It Works

### Step 1: User Clicks "New Chat" Button

ChatSidebar मा "+" button click गर्दा:
- UserSelector modal खुल्छ
- सबै available users देखाउँछ

### Step 2: User Selects Users

- User search गर्न सकिन्छ
- Multiple users select गर्न सकिन्छ
- Selected users highlight हुन्छ

### Step 3: Create Chat

- "Create Chat" button click गर्दा
- New chat create हुन्छ
- Selected users automatically chat मा add हुन्छन्

## Integration

### Update app/page.tsx

Main page मा UserSelector integrate गर्नुपर्छ:

```tsx
import { UserSelector } from '@/components/chat/UserSelector';

// State
const [isUserSelectorOpen, setIsUserSelectorOpen] = useState(false);

// Handler
const handleNewChat = () => {
  setIsUserSelectorOpen(true);
};

const handleSelectUsers = async (userIds: string[]) => {
  // Create chat with selected users
  const newChat = await createChat(userIds);
  if (newChat) {
    setSelectedChatId(newChat.id);
  }
};

// Render
<UserSelector
  isOpen={isUserSelectorOpen}
  onClose={() => setIsUserSelectorOpen(false)}
  onSelectUsers={handleSelectUsers}
  currentUserId={currentUser?.id}
/>
```

### Update ChatSidebar

ChatSidebar मा `onNewChat` prop already छ, तर main page मा integrate गर्नुपर्छ।

## Testing

1. दुई users ले login गर्नुहोस् (different Google accounts)
2. एक user ले "New Chat" button click गर्नुहोस्
3. UserSelector modal मा अर्को user देखिनुपर्छ
4. User select गरेर "Create Chat" click गर्नुहोस्
5. New chat create हुनुपर्छ
6. दुबै users ले chat देख्न सक्नुपर्छन्

## Next Steps

1. Main page (`app/page.tsx`) मा UserSelector integrate गर्नुहोस्
2. `onNewChat` handler मा UserSelector open गर्नुहोस्
3. Chat creation logic update गर्नुहोस्
4. Test गर्नुहोस् with two users

## Files Created

1. ✅ `components/chat/UserSelector.tsx` - User selection modal
2. ✅ `app/api/users/route.ts` - Users API
3. ✅ `app/api/chat/search/route.ts` - Chat search API

## Files to Update

1. ⏳ `app/page.tsx` - Integrate UserSelector
2. ⏳ `hooks/useChats.ts` - Update createChat function
3. ⏳ `lib/api/chat.ts` - Update createChat API call

