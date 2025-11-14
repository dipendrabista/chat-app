/**
 * Main Chat Application Page
 * 
 * Modern React chat application UI
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { ChatHeader } from '@/components/chat/ChatHeader';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { MessageInput } from '@/components/chat/MessageInput';
import { UserSelector } from '@/components/chat/UserSelector';
import { AddUsersToChat } from '@/components/chat/AddUsersToChat';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';
import { useChats } from '@/hooks/useChats';
import { useChatMessages } from '@/hooks/useChatMessages';
import { useSendMessage } from '@/hooks/useSendMessage';
import { useSocket } from '@/hooks/useSocket';
import { useUser } from '@/hooks/useUser';

export default function ChatApp() {
  const { data: session } = useSession();
  const { user, isLoading: userLoading } = useUser();
  const { chats, isLoading: chatsLoading, searchChats, createChat, refreshChats } = useChats();
  const [selectedChatId, setSelectedChatId] = useState<string | undefined>();
  const { theme, toggleTheme } = useTheme();
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUserSelectorOpen, setIsUserSelectorOpen] = useState(false);
  const [isAddUsersOpen, setIsAddUsersOpen] = useState(false);

  // Use session user if available, otherwise fall back to useUser hook
  const currentUser = session?.user
    ? {
        id: session.user.id || session.user.email || 'user-1',
        name: session.user.name || 'User',
        email: session.user.email || '',
        avatar: session.user.image,
        status: 'online' as const,
      }
    : user;

  // Store current user in users store when session changes (only once)
  const currentUserIdRef = useRef<string | null>(null);
  useEffect(() => {
    const userId = currentUser?.id || currentUser?.email;
    // Only add user if it hasn't been added before
    if (userId && userId !== currentUserIdRef.current) {
      currentUserIdRef.current = userId;
      import('@/lib/users-store').then(({ addUser }) => {
        addUser({
          id: userId,
          name: currentUser.name || 'User',
          email: currentUser.email || '',
          avatar: currentUser.avatar,
          status: 'online',
        });
      });
    }
  }, [currentUser?.id, currentUser?.email]);

  // Get messages for selected chat
  const {
    messages,
    isLoading: messagesLoading,
    addMessage,
    refreshMessages,
  } = useChatMessages({
    chatId: selectedChatId || '',
    limit: 50,
  });

  const { sendMessage, isSending } = useSendMessage({
    chatId: selectedChatId || '',
    currentUserId: currentUser?.id,
    onMessageSent: (message) => {
      addMessage(message);
    },
  });

  // Socket connection for real-time updates
  const { isConnected, sendTyping, sendReaction, sendReadReceipt } = useSocket({
    userId: currentUser?.id || '',
    chatId: selectedChatId,
    enabled: !!currentUser?.id,
    onMessage: (message) => {
      // Add new message received via socket
      if (message.senderId !== currentUser?.id) {
        addMessage(message);
      }
    },
    onTyping: (data) => {
      if (data.chatId === selectedChatId) {
        setIsTyping(data.isTyping);
        setTypingUser(data.userId);
      }
    },
    onReaction: (data) => {
      // Handle reaction updates via socket
      if (selectedChatId) {
        refreshMessages();
      }
    },
  });

  const selectedChat = chats.find((chat) => chat.id === selectedChatId);

    // Auto-select first chat if available (only once)
    const hasAutoSelectedRef = useRef(false);
    useEffect(() => {
      if (!selectedChatId && chats.length > 0 && !hasAutoSelectedRef.current) {
        hasAutoSelectedRef.current = true;
        setSelectedChatId(chats[0].id);
      }
    }, [chats, selectedChatId]);

  const handleSendMessage = async (content: string) => {
    if (!selectedChatId || !currentUser) return;

    await sendMessage(content);
  };

  const handleNewChat = () => {
    setIsUserSelectorOpen(true);
  };

  const handleSelectUsers = async (userIds: string[]) => {
    try {
      const newChat = await createChat(userIds);
      
      if (newChat) {
        // Set selected chat immediately
        setSelectedChatId(newChat.id);
        setIsUserSelectorOpen(false);
        
        // Refresh chats after a short delay to ensure list is updated
        // The createChat hook already adds to local state, but refresh ensures consistency
        // Small delay to let the UI update first
        setTimeout(async () => {
          await refreshChats();
        }, 200);
      } else {
        // Failed to create chat
      }
    } catch (error) {
      console.error('Error creating chat:', error);
    }
  };

  const handleAddUsersToChat = async (userIds: string[]) => {
    if (!selectedChatId) return;
    try {
      const { chatAPI } = await import('@/lib/api/chat');
      await chatAPI.addUsersToChat(selectedChatId, userIds);
      await refreshChats();
      setIsAddUsersOpen(false);
    } catch (error) {
      console.error('Error adding users to chat:', error);
    }
  };

  const handleOpenAddUsers = () => {
    setIsAddUsersOpen(true);
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      await searchChats(query);
    } else {
      // Refresh chats when search is cleared
      await refreshChats();
    }
  };

  const handleReaction = async (messageId: string, reaction: string) => {
    if (!selectedChatId) return;

    try {
      const { chatAPI } = await import('@/lib/api/chat');
      await chatAPI.addReaction(selectedChatId, messageId, reaction);
      sendReaction(messageId, reaction);
      refreshMessages();
    } catch (error) {
      console.error('Failed to add reaction:', error);
    }
  };

  const handleMessageRead = async (messageId: string) => {
    if (!selectedChatId || !currentUser) return;

    try {
      const { chatAPI } = await import('@/lib/api/chat');
      await chatAPI.markAsRead(selectedChatId, [messageId]);
      sendReadReceipt(messageId);
      refreshMessages();
    } catch (error) {
      console.error('Failed to mark message as read:', error);
    }
  };


  // Loading state
  if (userLoading && !currentUser) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show error if user is required but not available
  if (!currentUser && !userLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md p-6">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-foreground mb-2">Backend Connection Required</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Please ensure your backend server is running at{' '}
            <code className="bg-muted px-2 py-1 rounded text-xs">
              {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'}
            </code>
          </p>
          <p className="text-xs text-muted-foreground">
            Or set <code className="bg-muted px-1 rounded">NEXT_PUBLIC_USE_MOCK_DATA=true</code> in your .env file
            to use mock data for development.
          </p>
        </div>
      </div>
    );
  }

  // User is guaranteed to be non-null here due to the check above
  if (!currentUser) return null;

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
          onNewChat={handleNewChat}
          theme={theme}
          onThemeToggle={toggleTheme}
          searchQuery={searchQuery}
          onSearch={handleSearch}
          isLoading={chatsLoading}
        />
      </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col min-w-0">
              <ChatHeader chat={selectedChat} onAddUsers={handleOpenAddUsers} />
        <ChatWindow
          messages={messages}
          currentUserId={currentUser.id}
          isTyping={isTyping}
          typingUser={typingUser}
          onReaction={handleReaction}
          onMessageRead={handleMessageRead}
          isLoading={messagesLoading}
        />
        <MessageInput
          onSend={handleSendMessage}
          placeholder={selectedChat ? `Message ${selectedChat.name}...` : 'Select a chat...'}
          disabled={!selectedChatId || isSending}
          onTyping={(isTyping) => {
            if (selectedChatId) {
              sendTyping(selectedChatId, isTyping);
            }
          }}
        />
      </div>

      {/* Mobile Sidebar Toggle (for responsive) */}
      <div className="md:hidden fixed bottom-4 right-4 z-50">
        <button
          onClick={() => {
            // Mobile menu toggle logic
          }}
          className="p-3 bg-primary text-primary-foreground rounded-full shadow-lg"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </div>
      </div>

      {/* User Selector Modal */}
      <UserSelector
        isOpen={isUserSelectorOpen}
        onClose={() => setIsUserSelectorOpen(false)}
        onSelectUsers={handleSelectUsers}
        currentUserId={currentUser?.id}
      />

      {/* Add Users to Chat Modal */}
      {selectedChatId && (
        <AddUsersToChat
          isOpen={isAddUsersOpen}
          onClose={() => setIsAddUsersOpen(false)}
          onAddUsers={handleAddUsersToChat}
          chatId={selectedChatId}
          currentUserId={currentUser?.id}
          existingParticipantIds={selectedChat?.participants || []}
        />
      )}
    </ProtectedRoute>
  );
}


