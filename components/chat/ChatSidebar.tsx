/**
 * Chat Sidebar Component
 * 
 * Left sidebar showing recent chats, user avatar, online status, and search
 */

'use client';

import React, { useState } from 'react';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MoreVertical, Plus, Moon, Sun, LogOut } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Chat, User } from '@/types/chat';

interface ChatSidebarProps {
  chats: Chat[];
  currentUser: User;
  selectedChatId?: string;
  onChatSelect: (chatId: string) => void;
  onNewChat: () => void;
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
  searchQuery?: string;
  onSearch?: (query: string) => void;
  isLoading?: boolean;
}

export function ChatSidebar({
  chats,
  currentUser,
  selectedChatId,
  onChatSelect,
  onNewChat,
  theme,
  onThemeToggle,
  searchQuery: externalSearchQuery,
  onSearch,
  isLoading = false,
}: ChatSidebarProps) {
  const router = useRouter();
  const [internalSearchQuery, setInternalSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const handleSignOut = async (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    console.log('Sign out clicked');
    
    // Remove user from users store immediately
    if (currentUser?.id || currentUser?.email) {
      try {
        const { removeUser } = await import('@/lib/users-store');
        const userId = currentUser.id || currentUser.email || '';
        console.log('Removing user from store:', userId);
        removeUser(userId);
      } catch (error) {
        console.error('Error removing user from store:', error);
      }
    }

    // Clear session data from localStorage
    try {
      localStorage.removeItem('next-auth.session-token');
      localStorage.removeItem('next-auth.csrf-token');
      sessionStorage.clear();
    } catch (error) {
      // Ignore localStorage errors
    }

    // Call signOut in background (don't wait for it)
    // Suppress errors since we're redirecting anyway
    signOut({
      callbackUrl: '/auth/signin',
      redirect: false, // We'll handle redirect manually
    }).catch(() => {
      // Silently ignore errors - we're redirecting anyway
      // This prevents console errors from NextAuth CSRF fetch failures
    });

    // Small delay to allow NextAuth to start processing (but don't wait)
    setTimeout(() => {
      // Redirect after a tiny delay to allow NextAuth to start
      window.location.href = '/auth/signin';
    }, 50);
  };

  const searchQuery = externalSearchQuery !== undefined ? externalSearchQuery : internalSearchQuery;
  const setSearchQuery = onSearch || setInternalSearchQuery;

  const filteredChats = chats.filter((chat) =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedChats = filteredChats.filter((chat) => chat.isPinned);
  const unpinnedChats = filteredChats.filter((chat) => !chat.isPinned);

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      {/* User Profile Section */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className="h-10 w-10">
                <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                <AvatarFallback>{currentUser.name[0]}</AvatarFallback>
              </Avatar>
              <div
                className={cn(
                  'absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card',
                  currentUser.status === 'online' && 'bg-green-500',
                  currentUser.status === 'offline' && 'bg-gray-400',
                  currentUser.status === 'away' && 'bg-yellow-500',
                  currentUser.status === 'busy' && 'bg-red-500'
                )}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">
                {currentUser.name}
              </p>
              <p className="text-xs text-muted-foreground capitalize">{currentUser.status}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onThemeToggle}
              className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={onNewChat}
              className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
              title="New chat - Add users"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
              title="More options"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => {
              const value = e.target.value;
              if (onSearch) {
                onSearch(value);
              } else {
                setInternalSearchQuery(value);
              }
            }}
            className="pl-9 bg-background"
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Chats List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {/* Pinned Chats */}
          {pinnedChats.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">
                Pinned
              </p>
              <div className="space-y-1">
                {pinnedChats.map((chat) => (
                  <ChatItem
                    key={chat.id}
                    chat={chat}
                    isSelected={selectedChatId === chat.id}
                    onSelect={() => onChatSelect(chat.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Regular Chats */}
          {unpinnedChats.length > 0 && (
            <div>
              {pinnedChats.length > 0 && (
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">
                  All Chats
                </p>
              )}
              <div className="space-y-1">
                {unpinnedChats.map((chat) => (
                  <ChatItem
                    key={chat.id}
                    chat={chat}
                    isSelected={selectedChatId === chat.id}
                    onSelect={() => onChatSelect(chat.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {isLoading && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Loading chats...
            </div>
          )}

          {!isLoading && filteredChats.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              {searchQuery ? 'No chats found' : 'No chats yet'}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* User Profile and Sign Out */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
            <AvatarFallback>{currentUser.name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">
              {currentUser.name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {currentUser.email}
            </p>
          </div>
        </div>
        <Button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleSignOut(e);
          }}
          variant="ghost"
          className="w-full justify-start text-sm text-muted-foreground hover:text-foreground hover:bg-destructive/10 hover:text-destructive"
          type="button"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}

interface ChatItemProps {
  chat: Chat;
  isSelected: boolean;
  onSelect: () => void;
}

function ChatItem({ chat, isSelected, onSelect }: ChatItemProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={onSelect}
      className={cn(
        'w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left',
        isSelected
          ? 'bg-primary text-primary-foreground'
          : 'hover:bg-accent hover:text-accent-foreground'
      )}
    >
      <div className="relative flex-shrink-0">
        <Avatar className="h-12 w-12">
          <AvatarImage src={chat.avatar} alt={chat.name} />
          <AvatarFallback>{chat.name[0]}</AvatarFallback>
        </Avatar>
        {chat.isOnline && (
          <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-card" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <p
            className={cn(
              'text-sm font-semibold truncate',
              isSelected ? 'text-primary-foreground' : 'text-foreground'
            )}
          >
            {chat.name}
          </p>
          <span
            className={cn(
              'text-xs flex-shrink-0 ml-2',
              isSelected ? 'text-primary-foreground/70' : 'text-muted-foreground'
            )}
          >
            {chat.lastMessageTime}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <p
            className={cn(
              'text-xs truncate',
              isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'
            )}
          >
            {chat.isTyping ? (
              <span className="flex items-center gap-1">
                <span className="text-primary">typing</span>
                <TypingDots />
              </span>
            ) : (
              chat.lastMessage
            )}
          </p>
          {chat.unreadCount && chat.unreadCount > 0 && (
            <span
              className={cn(
                'flex-shrink-0 min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold flex items-center justify-center ml-2',
                isSelected
                  ? 'bg-primary-foreground text-primary'
                  : 'bg-primary text-primary-foreground'
              )}
            >
              {chat.unreadCount}
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
}

function TypingDots() {
  return (
    <span className="flex items-center gap-1">
      <span className="h-1 w-1 rounded-full bg-current animate-typing-dot [animation-delay:0ms]" />
      <span className="h-1 w-1 rounded-full bg-current animate-typing-dot [animation-delay:200ms]" />
      <span className="h-1 w-1 rounded-full bg-current animate-typing-dot [animation-delay:400ms]" />
    </span>
  );
}

