# User Add Integration Guide

## Files Created

1. ✅ `components/chat/UserSelector.tsx` - User selection modal
2. ✅ `app/api/users/route.ts` - Get all users API
3. ✅ `app/api/chat/route.ts` - Create chat API
4. ✅ `app/api/chat/[chatId]/messages/route.ts` - Messages API

## How to Integrate

### Step 1: Update app/page.tsx

Add these imports and state:

```tsx
import { UserSelector } from '@/components/chat/UserSelector';

// Add state
const [isUserSelectorOpen, setIsUserSelectorOpen] = useState(false);

// Update handleNewChat
const handleNewChat = () => {
  setIsUserSelectorOpen(true);
};

// Add handleSelectUsers
const handleSelectUsers = async (userIds: string[]) => {
  try {
    const newChat = await createChat(userIds);
    if (newChat) {
      setSelectedChatId(newChat.id);
      setIsUserSelectorOpen(false);
    }
  } catch (error) {
    console.error('Error creating chat:', error);
  }
};

// Add UserSelector component before closing </div>
<UserSelector
  isOpen={isUserSelectorOpen}
  onClose={() => setIsUserSelectorOpen(false)}
  onSelectUsers={handleSelectUsers}
  currentUserId={currentUser?.id}
/>
```

### Step 2: Update hooks/useChats.ts

Make sure `createChat` function exists and works:

```tsx
const createChat = useCallback(
  async (userIds: string[], name?: string): Promise<Chat | null> => {
    try {
      const newChat = await chatAPI.createChat(userIds, name);
      await refreshChats();
      return newChat;
    } catch (error) {
      console.error('Error creating chat:', error);
      return null;
    }
  },
  [refreshChats]
);
```

### Step 3: Update lib/api/chat.ts

Make sure `createChat` API call exists:

```tsx
async createChat(userIds: string[], name?: string): Promise<Chat> {
  const response = await this.request<ApiResponse<Chat>>('/chats', {
    method: 'POST',
    body: JSON.stringify({ userIds, name }),
  });
  return response.data;
}
```

## Testing Steps

1. **Two users login:**
   - Open two browser windows (or incognito + regular)
   - Login with different Google accounts

2. **User 1 adds User 2:**
   - User 1 clicks "+" button (New Chat)
   - UserSelector modal opens
   - User 1 searches/selects User 2
   - Click "Create Chat"

3. **Verify:**
   - New chat appears in sidebar
   - Both users can see the chat
   - Both users can send messages
   - Messages appear in real-time (polling every 2 seconds)

## Current Status

✅ UserSelector component created
✅ Users API created
✅ Chat creation API created
⏳ Need to integrate UserSelector in app/page.tsx
⏳ Need to update createChat function in hooks

## Next Steps

1. Update `app/page.tsx` to include UserSelector
2. Test with two logged-in users
3. Verify real-time message updates work

