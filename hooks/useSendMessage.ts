/**
 * useSendMessage Hook
 * 
 * Production-ready hook for sending messages
 * Falls back to mock message in development if backend is unavailable
 */

import { useState, useCallback } from 'react';
import { chatAPI } from '@/lib/api/chat';
import { config } from '@/lib/config';
import type { Message } from '@/lib/api/chat';

interface UseSendMessageProps {
  chatId: string;
  currentUserId?: string;
  onMessageSent?: (message: Message) => void;
  onError?: (error: Error) => void;
}

interface UseSendMessageReturn {
  sendMessage: (content: string, attachments?: File[]) => Promise<Message | null>;
  isSending: boolean;
  error: Error | null;
  isMockData?: boolean;
}

export function useSendMessage({
  chatId,
  currentUserId,
  onMessageSent,
  onError,
}: UseSendMessageProps): UseSendMessageReturn {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isMockData, setIsMockData] = useState(false);

  const sendMessage = useCallback(
    async (content: string, attachments?: File[]): Promise<Message | null> => {
      if (!content.trim() || !chatId) return null;

      setIsSending(true);
      setError(null);
      setIsMockData(false);

      try {
        const sentMessage = await chatAPI.sendMessage({
          chatId,
          content: content.trim(),
          attachments,
        });

        onMessageSent?.(sentMessage);
        return sentMessage;
      } catch (err) {
        // If backend is unavailable and we're in development, create mock message
        if (config.useMockData && err instanceof Error && err.message.includes('Failed to fetch')) {
          console.warn('Backend unavailable, creating mock message for development');
          const mockMessage: Message = {
            id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            senderId: currentUserId || 'user-1',
            senderName: 'You',
            content: content.trim(),
            timestamp: new Date(),
            isRead: false,
          };
          setIsMockData(true);
          onMessageSent?.(mockMessage);
          return mockMessage;
        } else {
          const error = err instanceof Error ? err : new Error('Failed to send message');
          setError(error);
          onError?.(error);
          return null;
        }
      } finally {
        setIsSending(false);
      }
    },
    [chatId, currentUserId, onMessageSent, onError]
  );

  return {
    sendMessage,
    isSending,
    error,
    isMockData,
  };
}

