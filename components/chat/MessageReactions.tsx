/**
 * Message Reactions Component
 * 
 * Displays reactions on messages (❤️😂👍)
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Reaction } from '@/types/chat';

interface MessageReactionsProps {
  reactions: Reaction[];
  className?: string;
}

export function MessageReactions({ reactions, className }: MessageReactionsProps) {
  // Group reactions by emoji
  const groupedReactions = reactions.reduce((acc, reaction) => {
    const emoji = reaction.emoji;
    if (!acc[emoji]) {
      acc[emoji] = [];
    }
    acc[emoji].push(reaction);
    return acc;
  }, {} as Record<string, Reaction[]>);

  return (
    <motion.div
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex gap-1 mt-1 flex-wrap', className)}
    >
      {Object.entries(groupedReactions).map(([emoji, reactionList]) => (
        <motion.button
          key={emoji}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-1 px-2 py-0.5 bg-background border border-border rounded-full text-xs hover:bg-accent transition-colors"
          title={reactionList.map((r) => r.userName).join(', ')}
        >
          <span>{emoji}</span>
          <span className="text-muted-foreground font-medium">{reactionList.length}</span>
        </motion.button>
      ))}
    </motion.div>
  );
}
