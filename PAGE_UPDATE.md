# app/page.tsx Update Guide

## Required Changes

### 1. Add Import

Add this import at the top:

```tsx
import { UserSelector } from '@/components/chat/UserSelector';
```

### 2. Add State

Add this state after other useState declarations:

```tsx
const [isUserSelectorOpen, setIsUserSelectorOpen] = useState(false);
```

### 3. Update handleNewChat

Find the `handleNewChat` function and update it to:

```tsx
const handleNewChat = () => {
  setIsUserSelectorOpen(true);
};
```

### 4. Add handleSelectUsers

Add this new function after handleNewChat:

```tsx
const handleSelectUsers = async (userIds: string[]) => {
  try {
    // Get createChat from useChats hook
    const newChat = await createChat(userIds);
    if (newChat) {
      setSelectedChatId(newChat.id);
      setIsUserSelectorOpen(false);
      // Refresh chats to show the new one
      await refreshChats();
    }
  } catch (error) {
    console.error('Error creating chat:', error);
  }
};
```

### 5. Add UserSelector Component

Add this component before the closing `</div>` or `</ProtectedRoute>`:

```tsx
{/* User Selector Modal */}
<UserSelector
  isOpen={isUserSelectorOpen}
  onClose={() => setIsUserSelectorOpen(false)}
  onSelectUsers={handleSelectUsers}
  currentUserId={currentUser?.id}
/>
```

### 6. Make sure useChats has createChat

In your `useChats` hook, make sure `createChat` is exported and available:

```tsx
const { chats, isLoading: chatsLoading, searchChats, createChat, refreshChats } = useChats();
```

## Complete Example

Here's how the relevant parts should look:

```tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { ChatHeader } from '@/components/chat/ChatHeader';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { MessageInput } from '@/components/chat/MessageInput';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { UserSelector } from '@/components/chat/UserSelector'; // ← Add this
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';
import { useChats } from '@/hooks/useChats';
// ... other imports

export default function ChatApp() {
  // ... existing code ...
  const [isUserSelectorOpen, setIsUserSelectorOpen] = useState(false); // ← Add this
  
  const { chats, isLoading: chatsLoading, searchChats, createChat, refreshChats } = useChats(); // ← Make sure createChat is here
  
  // ... existing code ...
  
  const handleNewChat = () => {
    setIsUserSelectorOpen(true); // ← Update this
  };
  
  const handleSelectUsers = async (userIds: string[]) => { // ← Add this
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
  
  // ... existing code ...
  
  return (
    <ProtectedRoute>
      <div className={cn('h-screen flex bg-background')}>
        {/* Sidebar */}
        <div className="hidden md:flex w-80 flex-shrink-0">
          <ChatSidebar
            chats={chats}
            currentUser={currentUser}
            selectedChatId={selectedChatId}
            onChatSelect={setSelectedChatId}
            onNewChat={handleNewChat} // ← This should open UserSelector
            theme={theme}
            onThemeToggle={toggleTheme}
            searchQuery={searchQuery}
            onSearch={handleSearch}
            isLoading={chatsLoading}
          />
        </div>
        
        {/* ... existing chat window code ... */}
        
        {/* User Selector Modal */}
        <UserSelector
          isOpen={isUserSelectorOpen}
          onClose={() => setIsUserSelectorOpen(false)}
          onSelectUsers={handleSelectUsers}
          currentUserId={currentUser?.id}
        />
      </div>
    </ProtectedRoute>
  );
}
```

## Quick Fix

If you can't find the exact location, just add these pieces:

1. **Import** - Add to top of file
2. **State** - Add with other useState
3. **Function** - Update handleNewChat and add handleSelectUsers
4. **Component** - Add before closing tag

