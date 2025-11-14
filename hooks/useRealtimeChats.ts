/**
 * useRealtimeChats Hook
 * 
 * Polling-based real-time chats hook
 * Automatically refreshes chats every 3 seconds
 */

import { useState, useEffect, useCallback } from 'react';
import { chatAPI } from '@/lib/api/chat';
import type { Chat } from '@/lib/api/chat';

interface UseRealtimeChatsReturn {
  chats: Chat[];
  isLoading: boolean;
  error: Error | null;
  createChat: (userIds: string[], name?: string) => Promise<Chat | null>;
  refreshChats: () => Promise<void>;
}

export function useRealtimeChats(): UseRealtimeChatsReturn {
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchChats = useCallback(async () => {
    try {
      const fetchedChats = await chatAPI.getChats();
      setChats(fetchedChats);
      setError(null);
    } catch (err) {
      // Only show error if it's not a connection error (dev mode)
      if (!(err instanceof Error && err.message.includes('Failed to fetch'))) {
        setError(err instanceof Error ? err : new Error('Failed to fetch chats'));
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  // Polling: Refresh chats every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchChats();
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(interval);
  }, [fetchChats]);

  const createChat = useCallback(
    async (userIds: string[], name?: string): Promise<Chat | null> => {
      try {
        const newChat = await chatAPI.createChat(userIds, name);
        await fetchChats(); // Refresh chats after creating
        return newChat;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create chat'));
        return null;
      }
    },
    [fetchChats]
  );

  const refreshChats = useCallback(async () => {
    await fetchChats();
  }, [fetchChats]);

  return {
    chats,
    isLoading,
    error,
    createChat,
    refreshChats,
  };
}

