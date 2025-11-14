/**
 * Chat API Service
 * 
 * Production-ready API service for chat operations
 * Replace base URL and endpoints with your actual backend
 */

import { ApiResponse, PaginatedResponse } from './types';
import { config } from '@/lib/config';

const API_BASE_URL = config.apiUrl;

export interface Chat {
  id: string;
  name: string;
  avatar?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount?: number;
  isOnline: boolean;
  isTyping?: boolean;
  isPinned?: boolean;
  participants?: string[];
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  timestamp: Date;
  isRead?: boolean;
  readBy?: string[];
  attachments?: any[];
  reactions?: any[];
}

export interface SendMessageRequest {
  chatId: string;
  content: string;
  attachments?: File[];
}

export interface SendMessageResponse {
  message: Message;
}

export interface GetChatsResponse extends ApiResponse<Chat[]> {
  chats: Chat[];
}

export interface GetMessagesResponse extends PaginatedResponse<Message> {
  messages: Message[];
}

class ChatAPI {
  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      credentials: 'include', // Include cookies for auth
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return response.json();
  }

        /**
         * Get all chats for the current user
         */
        async getChats(): Promise<Chat[]> {
          try {
            const response = await this.request<GetChatsResponse>('/chats');
            return response.chats || response.data || [];
          } catch (error) {
            // Fallback to /api/chat if /api/chats doesn't exist
            try {
              const response = await this.request<GetChatsResponse>('/chat');
              return response.chats || response.data || [];
            } catch (fallbackError) {
              throw error;
            }
          }
        }

        /**
         * Get messages for a specific chat
         */
        async getMessages(
          chatId: string,
          cursor?: string,
          limit: number = 50
        ): Promise<{ messages: Message[]; hasMore: boolean; nextCursor?: string }> {
          const params = new URLSearchParams({
            limit: limit.toString(),
          });
          if (cursor) {
            params.append('cursor', cursor);
          }

          try {
            const response = await this.request<GetMessagesResponse>(
              `/chats/${chatId}/messages?${params.toString()}`
            );
            return {
              messages: response.messages || response.items || [],
              hasMore: response.hasMore || false,
              nextCursor: response.nextCursor,
            };
          } catch (error) {
            // Fallback to /api/chat/[chatId]/messages if /api/chats doesn't exist
            try {
              const response = await this.request<GetMessagesResponse>(
                `/chat/${chatId}/messages?${params.toString()}`
              );
              return {
                messages: response.messages || response.items || [],
                hasMore: response.hasMore || false,
                nextCursor: response.nextCursor,
              };
            } catch (fallbackError) {
              throw error;
            }
          }
        }

        /**
         * Send a message
         */
        async sendMessage(request: SendMessageRequest): Promise<Message> {
          const formData = new FormData();
          formData.append('content', request.content);

          if (request.attachments && request.attachments.length > 0) {
            request.attachments.forEach((file, index) => {
              formData.append(`attachments[${index}]`, file);
            });
          }

          try {
            const response = await fetch(`${API_BASE_URL}/chats/${request.chatId}/messages`, {
              method: 'POST',
              body: formData,
              credentials: 'include',
              headers: {
                // Don't set Content-Type header for FormData - browser will set it with boundary
              },
            });

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({}));
              throw new Error(errorData.message || `Failed to send message: ${response.statusText}`);
            }

            const data = await response.json();
            return data.message || data.data;
          } catch (error) {
            // Fallback to /api/chat/[chatId]/messages if /api/chats doesn't exist
            try {
              const response = await fetch(`${API_BASE_URL}/chat/${request.chatId}/messages`, {
                method: 'POST',
                body: formData,
                credentials: 'include',
              });

              if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Failed to send message: ${response.statusText}`);
              }

              const data = await response.json();
              return data.message || data.data;
            } catch (fallbackError) {
              throw error;
            }
          }
        }

  /**
   * Mark messages as read
   */
  async markAsRead(chatId: string, messageIds: string[]): Promise<void> {
    await this.request(`/chats/${chatId}/messages/read`, {
      method: 'POST',
      body: JSON.stringify({ messageIds }),
    });
  }

  /**
   * Add reaction to a message
   */
  async addReaction(
    chatId: string,
    messageId: string,
    reaction: string
  ): Promise<void> {
    await this.request(`/chats/${chatId}/messages/${messageId}/reactions`, {
      method: 'POST',
      body: JSON.stringify({ reaction }),
    });
  }

  /**
   * Remove reaction from a message
   */
  async removeReaction(
    chatId: string,
    messageId: string,
    reaction: string
  ): Promise<void> {
    await this.request(
      `/chats/${chatId}/messages/${messageId}/reactions/${reaction}`,
      {
        method: 'DELETE',
      }
    );
  }

  /**
   * Create a new chat
   */
  async createChat(userIds: string[], name?: string): Promise<Chat> {
    try {
      const response = await this.request<{ chat: Chat }>('/chats', {
        method: 'POST',
        body: JSON.stringify({ userIds, name }),
      });
      
      // Ensure chat object has all required fields
      const chat = response.chat || response;
      if (!chat.id) {
        throw new Error('Invalid chat response from server');
      }
      
      // Normalize chat object to ensure all fields are present
      const normalizedChat: Chat = {
        id: chat.id,
        name: chat.name || 'New Chat',
        avatar: chat.avatar,
        lastMessage: chat.lastMessage || 'No messages yet',
        lastMessageTime: chat.lastMessageTime || '',
        unreadCount: chat.unreadCount || 0,
        isOnline: chat.isOnline !== undefined ? chat.isOnline : true,
        isPinned: chat.isPinned || false,
        participants: chat.participants,
      };
      
      return normalizedChat;
    } catch (error) {
      // Fallback to /api/chat if /api/chats doesn't exist
      try {
        const response = await this.request<{ chat: Chat }>('/chat', {
          method: 'POST',
          body: JSON.stringify({ userIds, name }),
        });
        
        const chat = response.chat || response;
        const normalizedChat: Chat = {
          id: chat.id,
          name: chat.name || 'New Chat',
          avatar: chat.avatar,
          lastMessage: chat.lastMessage || 'No messages yet',
          lastMessageTime: chat.lastMessageTime || '',
          unreadCount: chat.unreadCount || 0,
          isOnline: chat.isOnline !== undefined ? chat.isOnline : true,
          isPinned: chat.isPinned || false,
          participants: chat.participants,
        };
        
        return normalizedChat;
      } catch (fallbackError) {
        console.error('Failed to create chat:', error);
        throw error;
      }
    }
  }

  /**
   * Delete a chat
   */
  async deleteChat(chatId: string): Promise<void> {
    await this.request(`/chats/${chatId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Search chats
   */
  async searchChats(query: string): Promise<Chat[]> {
    const response = await this.request<GetChatsResponse>(
      `/chats/search?q=${encodeURIComponent(query)}`
    );
    return response.chats || response.data || [];
  }

  /**
   * Add users to an existing chat
   */
  async addUsersToChat(chatId: string, userIds: string[]): Promise<Chat> {
    const response = await this.request<ApiResponse<Chat>>(`/chats/${chatId}`, {
      method: 'PATCH',
      body: JSON.stringify({ userIds }),
    });
    return response.data;
  }

  /**
   * Get chat details
   */
  async getChat(chatId: string): Promise<Chat> {
    const response = await this.request<ApiResponse<Chat>>(`/chats/${chatId}`);
    return response.data;
  }
}

export const chatAPI = new ChatAPI();

