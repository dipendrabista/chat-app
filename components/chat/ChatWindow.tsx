/**
 * Chat Window Component
 * 
 * Main chat window with message bubbles, timestamps, reactions, read receipts, and smooth scrolling
 */

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Smile, ThumbsUp } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Message, Reaction } from '@/types/chat';
import { formatMessageTime } from '@/lib/dateUtils';
import { MessageReactions } from './MessageReactions';
import { TypingIndicator } from './TypingIndicator';

interface ChatWindowProps {
  messages: Message[];
  currentUserId: string;
  isTyping?: boolean;
  typingUser?: string;
  onReaction?: (messageId: string, reaction: string) => void;
  onMessageRead?: (messageId: string) => void;
  isLoading?: boolean;
}

export function ChatWindow({
  messages,
  currentUserId,
  isTyping = false,
  typingUser,
  onReaction,
  onMessageRead,
  isLoading = false,
}: ChatWindowProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showReactionPicker, setShowReactionPicker] = useState<string | null>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Mark messages as read when they come into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const messageId = entry.target.getAttribute('data-message-id');
            if (messageId) {
              onMessageRead?.(messageId);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    const messageElements = document.querySelectorAll('[data-message-id]');
    messageElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [messages, onMessageRead]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-sm text-muted-foreground">Loading messages...</p>
        </div>
      </div>
    );
  }

  if (messages.length === 0 && !isTyping) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-lg font-semibold text-muted-foreground mb-2">No messages yet</p>
          <p className="text-sm text-muted-foreground">Start the conversation!</p>
        </div>
      </div>
    );
  }

  const quickReactions = [
    { emoji: '❤️', name: 'heart' },
    { emoji: '😂', name: 'laugh' },
    { emoji: '👍', name: 'thumbsup' },
  ];

  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-4" ref={scrollAreaRef}>
        {messages.map((message, index) => {
          const isOwnMessage = message.senderId === currentUserId;
          const showAvatar = index === 0 || messages[index - 1].senderId !== message.senderId;
          const showTime =
            index === messages.length - 1 ||
            new Date(message.timestamp).getTime() -
              new Date(messages[index + 1].timestamp).getTime() >
              300000; // 5 minutes

          const hasReadReceipt = message.isRead && message.readBy && message.readBy.length > 0;

          return (
            <AnimatePresence key={message.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={cn('flex gap-3 group', isOwnMessage && 'flex-row-reverse')}
                data-message-id={message.id}
              >
                {showAvatar ? (
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarImage src={message.senderAvatar} alt={message.senderName} />
                    <AvatarFallback>{message.senderName[0]}</AvatarFallback>
                  </Avatar>
                ) : (
                  <div className="w-8 flex-shrink-0" />
                )}

                <div className={cn('flex flex-col max-w-[70%]', isOwnMessage && 'items-end')}>
                  {showAvatar && (
                    <p className="text-xs text-muted-foreground mb-1 px-1">
                      {isOwnMessage ? 'You' : message.senderName}
                    </p>
                  )}
                  <div className="relative">
                    <div
                      className={cn(
                        'rounded-2xl px-4 py-2',
                        isOwnMessage
                          ? 'bg-primary text-primary-foreground rounded-br-sm'
                          : 'bg-muted text-foreground rounded-bl-sm'
                      )}
                    >
                      <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                    </div>

                    {/* Reactions */}
                    {message.reactions && message.reactions.length > 0 && (
                      <MessageReactions reactions={message.reactions} className="mt-1" />
                    )}

                    {/* Reaction Picker */}
                    {showReactionPicker === message.id && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className={cn(
                          'absolute top-full mt-1 flex gap-1 bg-popover border border-border rounded-lg p-1 shadow-lg z-10',
                          isOwnMessage ? 'right-0' : 'left-0'
                        )}
                      >
                        {quickReactions.map((reaction) => (
                          <Button
                            key={reaction.name}
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 hover:bg-accent"
                            onClick={() => {
                              onReaction?.(message.id, reaction.emoji);
                              setShowReactionPicker(null);
                            }}
                          >
                            {reaction.emoji}
                          </Button>
                        ))}
                      </motion.div>
                    )}

                    {/* Reaction Button (on hover) */}
                    <button
                      onClick={() =>
                        setShowReactionPicker(showReactionPicker === message.id ? null : message.id)
                      }
                      className={cn(
                        'absolute opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full bg-popover border border-border shadow-sm',
                        isOwnMessage
                          ? 'top-0 -left-8 -translate-x-full'
                          : 'top-0 -right-8 translate-x-full'
                      )}
                      title="Add reaction"
                    >
                      <Smile className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </div>

                  {/* Timestamp and Read Receipt */}
                  <div
                    className={cn(
                      'flex items-center gap-1 mt-1 px-1',
                      isOwnMessage && 'flex-row-reverse'
                    )}
                  >
                    <p className="text-xs text-muted-foreground">
                      {formatMessageTime(message.timestamp)}
                    </p>
                    {isOwnMessage && (
                      <div className="flex items-center gap-0.5">
                        {hasReadReceipt ? (
                          <span className="text-xs text-primary">✓✓</span>
                        ) : (
                          <span className="text-xs text-muted-foreground">✓</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          );
        })}

        {/* Typing Indicator */}
        {isTyping && typingUser && (
          <TypingIndicator userName={typingUser} />
        )}

        <div ref={messagesEndRef} />
      </div>
    </ScrollArea>
  );
}

