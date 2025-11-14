/**
 * useChatMessages Hook
 * 
 * Production-ready hook for managing chat messages
 * Falls back to mock data in development if backend is unavailable
 */

import { useState, useEffect, useCallback } from 'react';
import { chatAPI } from '@/lib/api/chat';
import { config } from '@/lib/config';
import type { Message } from '@/lib/api/chat';

interface UseChatMessagesProps {
  chatId: string;
  limit?: number;
}

interface UseChatMessagesReturn {
  messages: Message[];
  isLoading: boolean;
  error: Error | null;
  hasMore: boolean;
  isMockData?: boolean;
  loadMore: () => Promise<void>;
  addMessage: (message: Message) => void;
  updateMessage: (messageId: string, updates: Partial<Message>) => void;
  deleteMessage: (messageId: string) => void;
  refreshMessages: () => Promise<void>;
}

// Mock messages for development
const mockMessages: Record<string, Message[]> = {
  'chat-1': [
    {
      id: 'msg-1',
      senderId: 'user-2',
      senderName: 'John Doe',
      senderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
      content: 'Hey! How are you doing?',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      isRead: true,
    },
    {
      id: 'msg-2',
      senderId: 'user-1',
      senderName: 'You',
      senderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=You',
      content: 'I am doing great, thanks for asking! How about you?',
      timestamp: new Date(Date.now() - 1000 * 60 * 25),
      isRead: true,
    },
    {
      id: 'msg-3',
      senderId: 'user-2',
      senderName: 'John Doe',
      senderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
      content: 'Pretty good! Just working on some projects. Do you have time for a quick call?',
      timestamp: new Date(Date.now() - 1000 * 60 * 20),
      isRead: true,
    },
  ],
  'chat-2': [
    {
      id: 'msg-4',
      senderId: 'user-3',
      senderName: 'Sarah Smith',
      senderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
      content: 'Hey! I wanted to thank you for your help with the project yesterday.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      isRead: true,
    },
    {
      id: 'msg-5',
      senderId: 'user-1',
      senderName: 'You',
      senderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=You',
      content: 'No problem at all! Happy to help. How did it go?',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 1.5),
      isRead: true,
    },
  ],
};

export function useChatMessages({
  chatId,
  limit = 50,
}: UseChatMessagesProps): UseChatMessagesReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [isMockData, setIsMockData] = useState(false);

  const fetchMessages = useCallback(
    async (cursor?: string, append: boolean = false) => {
      if (!chatId) return;

      setIsLoading(true);
      setError(null);

      try {
        const response = await chatAPI.getMessages(chatId, cursor, limit);
        
        if (append) {
          setMessages((prev) => [...response.messages, ...prev]);
        } else {
          setMessages(response.messages);
        }
        
        setHasMore(response.hasMore);
        setNextCursor(response.nextCursor);
        setIsMockData(false);
      } catch (err) {
        // If backend is unavailable and we're in development, use mock data
        if (config.useMockData && err instanceof Error && err.message.includes('Failed to fetch')) {
          console.warn('Backend unavailable, using mock messages data for development');
          const mockData = mockMessages[chatId] || [];
          setMessages(mockData);
          setHasMore(false);
          setIsMockData(true);
          setError(null);
        } else {
          setError(err instanceof Error ? err : new Error('Failed to fetch messages'));
        }
      } finally {
        setIsLoading(false);
      }
    },
    [chatId, limit]
  );

  useEffect(() => {
    if (chatId) {
      fetchMessages();
    }
  }, [chatId, fetchMessages]);

  const loadMore = useCallback(async () => {
    if (hasMore && nextCursor && !isLoading) {
      await fetchMessages(nextCursor, true);
    }
  }, [hasMore, nextCursor, isLoading, fetchMessages]);

  const addMessage = useCallback((message: Message) => {
    setMessages((prev) => [...prev, message]);
  }, []);

  const updateMessage = useCallback((messageId: string, updates: Partial<Message>) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, ...updates } : msg))
    );
  }, []);

  const deleteMessage = useCallback((messageId: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
  }, []);

  const refreshMessages = useCallback(async () => {
    await fetchMessages();
  }, [fetchMessages]);

  return {
    messages,
    isLoading,
    error,
    hasMore,
    loadMore,
    addMessage,
    updateMessage,
    deleteMessage,
    refreshMessages,
  };
}

