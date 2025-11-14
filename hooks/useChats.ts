/**
 * useChats Hook
 * 
 * Production-ready hook for fetching and managing chats
 * Falls back to mock data in development if backend is unavailable
 */

import { useState, useEffect, useCallback } from 'react';
import { chatAPI } from '@/lib/api/chat';
import { config } from '@/lib/config';
import type { Chat } from '@/lib/api/chat';

interface UseChatsReturn {
  chats: Chat[];
  isLoading: boolean;
  error: Error | null;
  isMockData?: boolean;
  refreshChats: () => Promise<void>;
  searchChats: (query: string) => Promise<void>;
  createChat: (userIds: string[], name?: string) => Promise<Chat | null>;
  deleteChat: (chatId: string) => Promise<void>;
}

// Mock chats for development
const mockChats: Chat[] = [
  {
    id: 'chat-1',
    name: 'John Doe',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    lastMessage: 'Hey! How are you doing?',
    lastMessageTime: '2:30 PM',
    unreadCount: 2,
    isOnline: true,
    isPinned: true,
  },
  {
    id: 'chat-2',
    name: 'Sarah Smith',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    lastMessage: 'Thanks for the help!',
    lastMessageTime: '1:15 PM',
    unreadCount: 0,
    isOnline: true,
    isPinned: true,
  },
  {
    id: 'chat-3',
    name: 'Mike Johnson',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
    lastMessage: 'See you tomorrow!',
    lastMessageTime: '12:45 PM',
    unreadCount: 0,
    isOnline: false,
  },
];

export function useChats(): UseChatsReturn {
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isMockData, setIsMockData] = useState(false);

  const fetchChats = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const fetchedChats = await chatAPI.getChats();
      setChats(fetchedChats);
      setIsMockData(false);
    } catch (err) {
      // If backend is unavailable and we're in development, use mock data
      if (config.useMockData && err instanceof Error && err.message.includes('Failed to fetch')) {
        console.warn('Backend unavailable, using mock chats data for development');
        setChats(mockChats);
        setIsMockData(true);
        setError(null);
      } else {
        setError(err instanceof Error ? err : new Error('Failed to fetch chats'));
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  const refreshChats = useCallback(async () => {
    // Don't clear existing chats - just refresh to get any new ones
    // This preserves the newly created chat in the list
    setIsLoading(true);
    setError(null);

    try {
      const fetchedChats = await chatAPI.getChats();
      
      // Merge with existing chats to preserve newly created ones
      setChats((prev) => {
        const existingChatIds = new Set(prev.map((chat) => chat.id));
        const newChats = fetchedChats.filter((chat) => !existingChatIds.has(chat.id));
        return [...prev, ...newChats];
      });
      
      setIsMockData(false);
    } catch (err) {
      // If backend is unavailable and we're in development, keep existing chats
      if (config.useMockData && err instanceof Error && err.message.includes('Failed to fetch')) {
        console.warn('Backend unavailable, keeping existing chats');
        // Keep existing chats - don't clear them
      } else {
        setError(err instanceof Error ? err : new Error('Failed to refresh chats'));
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const searchChats = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await chatAPI.searchChats(query);
      setChats(results);
      setIsMockData(false);
    } catch (err) {
      // If backend is unavailable and we're in development, filter mock data
      if (config.useMockData && err instanceof Error && err.message.includes('Failed to fetch')) {
        const filtered = mockChats.filter((chat) =>
          chat.name.toLowerCase().includes(query.toLowerCase())
        );
        setChats(filtered);
        setIsMockData(true);
        setError(null);
      } else {
        setError(err instanceof Error ? err : new Error('Failed to search chats'));
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createChat = useCallback(
    async (userIds: string[], name?: string): Promise<Chat | null> => {
      setError(null);
      try {
        const newChat = await chatAPI.createChat(userIds, name);
        
        if (!newChat) {
          return null;
        }
        
        // Add chat to local state immediately
        setChats((prev) => {
          // Check if chat already exists
          const exists = prev.some((chat) => chat.id === newChat.id);
          if (exists) {
            return prev;
          }
          return [newChat, ...prev];
        });
        
        return newChat;
      } catch (err) {
        console.error('Error creating chat:', err);
        setError(err instanceof Error ? err : new Error('Failed to create chat'));
        return null;
      }
    },
    []
  );

  const deleteChat = useCallback(async (chatId: string) => {
    setError(null);
    try {
      await chatAPI.deleteChat(chatId);
      setChats((prev) => prev.filter((chat) => chat.id !== chatId));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete chat'));
      throw err;
    }
  }, []);

  return {
    chats,
    isLoading,
    error,
    refreshChats,
    searchChats,
    createChat,
    deleteChat,
  };
}

