/**
 * useRealtimeMessages Hook
 * 
 * Polling-based real-time messages hook for development
 * Automatically refreshes messages every 2 seconds
 */

import { useState, useEffect, useCallback } from 'react';
import { chatAPI } from '@/lib/api/chat';
import type { Message } from '@/lib/api/chat';

interface UseRealtimeMessagesProps {
  chatId: string;
  currentUserId: string;
  enabled?: boolean;
}

interface UseRealtimeMessagesReturn {
  messages: Message[];
  isLoading: boolean;
  error: Error | null;
  sendMessage: (content: string) => Promise<void>;
}

export function useRealtimeMessages({
  chatId,
  currentUserId,
  enabled = true,
}: UseRealtimeMessagesProps): UseRealtimeMessagesReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!chatId || !enabled) return;

    try {
      const response = await chatAPI.getMessages(chatId);
      setMessages(response.messages);
      setError(null);
    } catch (err) {
      // Only show error if it's not a connection error (dev mode)
      if (!(err instanceof Error && err.message.includes('Failed to fetch'))) {
        setError(err instanceof Error ? err : new Error('Failed to fetch messages'));
      }
    } finally {
      setIsLoading(false);
    }
  }, [chatId, enabled]);

  // Initial fetch
  useEffect(() => {
    if (chatId && enabled) {
      setIsLoading(true);
      fetchMessages();
    }
  }, [chatId, enabled, fetchMessages]);

  // Polling: Refresh messages every 2 seconds
  useEffect(() => {
    if (!chatId || !enabled) return;

    const interval = setInterval(() => {
      fetchMessages();
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [chatId, enabled, fetchMessages]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!chatId || !content.trim()) return;

      try {
        await chatAPI.sendMessage({
          chatId,
          content: content.trim(),
        });

        // Immediately fetch messages to show the new one
        await fetchMessages();
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to send message'));
        throw err;
      }
    },
    [chatId, fetchMessages]
  );

  return {
    messages,
    isLoading,
    error,
    sendMessage,
  };
}

