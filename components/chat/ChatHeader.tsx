/**
 * Chat Header Component
 * 
 * Header showing chat name, status (online/typing), and menu icons
 */

'use client';

import React from 'react';
import { Phone, Video, MoreVertical, Search, Info, UserPlus } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Chat } from '@/types/chat';

interface ChatHeaderProps {
  chat?: Chat;
  onAddUsers?: () => void;
}

export function ChatHeader({ chat, onAddUsers }: ChatHeaderProps) {
  if (!chat) {
    return (
      <div className="h-16 border-b border-border bg-card flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Select a chat to start messaging</p>
      </div>
    );
  }

  return (
    <div className="h-16 border-b border-border bg-card flex items-center justify-between px-4">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="relative flex-shrink-0">
          <Avatar className="h-10 w-10">
            <AvatarImage src={chat.avatar} alt={chat.name} />
            <AvatarFallback>{chat.name[0]}</AvatarFallback>
          </Avatar>
          {chat.isOnline && (
            <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-card" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-semibold text-foreground truncate">{chat.name}</h2>
          <p className="text-xs text-muted-foreground truncate">
            {chat.isTyping ? (
              <span className="flex items-center gap-1 text-primary">
                <span>typing</span>
                <span className="flex gap-1">
                  <span className="h-1 w-1 rounded-full bg-current animate-typing-dot [animation-delay:0ms]" />
                  <span className="h-1 w-1 rounded-full bg-current animate-typing-dot [animation-delay:200ms]" />
                  <span className="h-1 w-1 rounded-full bg-current animate-typing-dot [animation-delay:400ms]" />
                </span>
              </span>
            ) : chat.isOnline ? (
              'Online'
            ) : (
              'Offline'
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        {onAddUsers && (
          <Button variant="ghost" size="icon" title="Add users" onClick={onAddUsers}>
            <UserPlus className="h-5 w-5" />
          </Button>
        )}
        <Button variant="ghost" size="icon" title="Search">
          <Search className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" title="Voice call">
          <Phone className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" title="Video call">
          <Video className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" title="Chat info">
          <Info className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" title="More options">
          <MoreVertical className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

