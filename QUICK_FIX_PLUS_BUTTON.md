# Plus Button Fix - Quick Solution

## Problem
Plus icon (New Chat button) click गर्दा कुनै काम नहुँदा UserSelector modal खुल्नुपर्छ।

## Solution

### Step 1: app/page.tsx मा यो import add गर्नुहोस्:

```tsx
import { UserSelector } from '@/components/chat/UserSelector';
```

### Step 2: State add गर्नुहोस्:

```tsx
const [isUserSelectorOpen, setIsUserSelectorOpen] = useState(false);
```

### Step 3: handleNewChat update गर्नुहोस्:

Find this function:
```tsx
const handleNewChat = async () => {
  // TODO: Implement user selection UI
  // For now, this is a placeholder
  console.log('New chat - implement user selection UI');
};
```

Replace with:
```tsx
const handleNewChat = () => {
  setIsUserSelectorOpen(true);
};
```

### Step 4: handleSelectUsers function add गर्नुहोस्:

```tsx
const handleSelectUsers = async (userIds: string[]) => {
  try {
    const newChat = await createChat(userIds);
    if (newChat) {
      setSelectedChatId(newChat.id);
      setIsUserSelectorOpen(false);
      await refreshChats();
    }
  } catch (error) {
    console.error('Error creating chat:', error);
  }
};
```

### Step 5: UserSelector component add गर्नुहोस्:

Return statement मा, closing `</div>` वा `</ProtectedRoute>` भन्दा अघि:

```tsx
<UserSelector
  isOpen={isUserSelectorOpen}
  onClose={() => setIsUserSelectorOpen(false)}
  onSelectUsers={handleSelectUsers}
  currentUserId={currentUser?.id}
/>
```

### Step 6: useChats hook check गर्नुहोस्:

Make sure `createChat` available छ:

```tsx
const { chats, isLoading: chatsLoading, searchChats, createChat, refreshChats } = useChats();
```

## Testing

1. Plus icon click गर्नुहोस्
2. UserSelector modal खुल्नुपर्छ
3. Users देखिनुपर्छन्
4. User select गरेर "Create Chat" click गर्नुहोस्
5. New chat create हुनुपर्छ

## Files to Check

1. ✅ `components/chat/UserSelector.tsx` - Already created
2. ✅ `app/api/users/route.ts` - Already created
3. ✅ `app/api/chat/route.ts` - Already created
4. ⏳ `app/page.tsx` - Need to update

