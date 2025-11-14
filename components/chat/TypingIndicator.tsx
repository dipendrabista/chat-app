/**
 * Typing Indicator Component
 * 
 * Shows "User is typing..." with animated dots
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface TypingIndicatorProps {
  userName: string;
  userAvatar?: string;
}

export function TypingIndicator({ userName, userAvatar }: TypingIndicatorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="flex gap-3 items-start"
    >
      <Avatar className="h-8 w-8 flex-shrink-0">
        {userAvatar && <img src={userAvatar} alt={userName} />}
        <AvatarFallback>{userName[0]}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <p className="text-xs text-muted-foreground mb-1 px-1">{userName}</p>
        <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-2 inline-flex items-center gap-1">
          <span className="text-sm text-muted-foreground">{userName} is typing</span>
          <div className="flex gap-1">
            <motion.span
              className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
              animate={{
                y: [0, -4, 0],
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: 0,
              }}
            />
            <motion.span
              className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
              animate={{
                y: [0, -4, 0],
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: 0.2,
              }}
            />
            <motion.span
              className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
              animate={{
                y: [0, -4, 0],
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: 0.4,
              }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

