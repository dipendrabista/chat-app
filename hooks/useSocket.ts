/**
 * useSocket Hook
 * 
 * Placeholder hook for WebSocket connection
 * Replace with actual Socket.IO or native WebSocket implementation
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { Message } from '@/types/chat';
import { config } from '@/lib/config';

interface SocketEvents {
  message: (message: Message) => void;
  typing: (data: { chatId: string; userId: string; isTyping: boolean }) => void;
  readReceipt: (data: { messageId: string; userId: string }) => void;
  reaction: (data: { messageId: string; reaction: string; userId: string }) => void;
  userOnline: (data: { userId: string; isOnline: boolean }) => void;
}

interface UseSocketProps {
  userId: string;
  chatId?: string;
  enabled?: boolean;
  onMessage?: (message: Message) => void;
  onTyping?: (data: { chatId: string; userId: string; isTyping: boolean }) => void;
  onReadReceipt?: (data: { messageId: string; userId: string }) => void;
  onReaction?: (data: { messageId: string; reaction: string; userId: string }) => void;
  onUserOnline?: (data: { userId: string; isOnline: boolean }) => void;
}

interface UseSocketReturn {
  isConnected: boolean;
  isConnecting: boolean;
  error: Error | null;
  sendMessage: (message: Message) => void;
  sendTyping: (chatId: string, isTyping: boolean) => void;
  sendReadReceipt: (messageId: string) => void;
  sendReaction: (messageId: string, reaction: string) => void;
  connect: () => void;
  disconnect: () => void;
}

export function useSocket({
  userId,
  chatId,
  enabled = true,
  onMessage,
  onTyping,
  onReadReceipt,
  onReaction,
  onUserOnline,
}: UseSocketProps): UseSocketReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  // const socketRef = useRef<Socket | null>(null); // For Socket.IO

  const handleSocketMessage = useCallback((data: any) => {
    switch (data.type) {
      case 'message':
        onMessage?.(data.message);
        break;
      case 'typing':
        onTyping?.(data.data || data);
        break;
      case 'readReceipt':
        onReadReceipt?.(data.data || data);
        break;
      case 'reaction':
        onReaction?.(data.data || data);
        break;
      case 'userOnline':
        onUserOnline?.(data.data || data);
        break;
      default:
        console.warn('Unknown socket message type:', data.type);
    }
  }, [onMessage, onTyping, onReadReceipt, onReaction, onUserOnline]);

  const connect = useCallback(() => {
    if (!enabled || socketRef.current?.readyState === WebSocket.OPEN) return;

    setIsConnecting(true);
    setError(null);

    try {
      // Production-ready WebSocket connection
      // In development, if WebSocket URL is not available, skip connection
      const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3000';
      
      // Skip WebSocket connection in development if backend is unavailable
      if (config.useMockData && !config.enableWebSocket) {
        console.warn('WebSocket disabled in development mode');
        setIsConnecting(false);
        return;
      }

      const ws = new WebSocket(`${wsUrl}?userId=${userId}`);
      socketRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setIsConnecting(false);
      };

      ws.onerror = (error) => {
        // In development, don't show error if mock data is enabled
        if (!config.useMockData) {
          setError(new Error('WebSocket connection error'));
        }
        setIsConnecting(false);
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsConnecting(false);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          handleSocketMessage(data);
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };
    } catch (err) {
      // In development, don't show error if mock data is enabled
      if (!config.useMockData) {
        setError(err instanceof Error ? err : new Error('Failed to connect to socket'));
      }
      setIsConnecting(false);
    }
  }, [enabled, userId, handleSocketMessage]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
      setIsConnected(false);
    }
  }, []);

  const sendMessage = useCallback(
    (message: Message) => {
      if (!isConnected || !socketRef.current) return;

      socketRef.current.send(JSON.stringify({ type: 'message', data: message }));
      onMessage?.(message);
    },
    [isConnected, onMessage]
  );

  const sendTyping = useCallback(
    (chatId: string, isTyping: boolean) => {
      if (!isConnected || !socketRef.current) return;

      socketRef.current.send(
        JSON.stringify({ type: 'typing', data: { chatId, userId, isTyping } })
      );
      onTyping?.({ chatId, userId, isTyping });
    },
    [isConnected, userId, onTyping]
  );

  const sendReadReceipt = useCallback(
    (messageId: string) => {
      if (!isConnected || !socketRef.current) return;

      socketRef.current.send(
        JSON.stringify({ type: 'readReceipt', data: { messageId, userId } })
      );
      onReadReceipt?.({ messageId, userId });
    },
    [isConnected, userId, onReadReceipt]
  );

  const sendReaction = useCallback(
    (messageId: string, reaction: string) => {
      if (!isConnected || !socketRef.current) return;

      socketRef.current.send(
        JSON.stringify({ type: 'reaction', data: { messageId, reaction, userId } })
      );
      onReaction?.({ messageId, reaction, userId });
    },
    [isConnected, userId, onReaction]
  );

  useEffect(() => {
    if (enabled && userId) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [enabled, userId, connect, disconnect]);

  return {
    isConnected,
    isConnecting,
    error,
    sendMessage,
    sendTyping,
    sendReadReceipt,
    sendReaction,
    connect,
    disconnect,
  };
}

