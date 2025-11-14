/**
 * Add Users to Chat Component
 * 
 * Component to add users to existing chat (similar to Teams)
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, UserPlus, Check, Users } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  status: 'online' | 'offline' | 'away' | 'busy';
}

interface AddUsersToChatProps {
  isOpen: boolean;
  onClose: () => void;
  onAddUsers: (userIds: string[]) => Promise<void>;
  chatId: string;
  currentUserId?: string;
  existingParticipantIds?: string[];
}

export function AddUsersToChat({
  isOpen,
  onClose,
  onAddUsers,
  chatId,
  currentUserId,
  existingParticipantIds = [],
}: AddUsersToChatProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
      setSelectedUserIds([]);
      setSearchQuery('');
    }
  }, [isOpen, existingParticipantIds]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/users', {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        // Filter out users who are already in the chat
        const availableUsers = (data.users || []).filter(
          (user: User) => !existingParticipantIds.includes(user.id) && user.id !== currentUserId
        );
        setUsers(availableUsers);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    );
  });

  const toggleUser = (userId: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleAddByEmail = async (email: string) => {
    if (!email || !email.includes('@')) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/users/add-by-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim() }),
      });

      if (response.ok) {
        const data = await response.json();
        const newUser = data.user;

        // Add to users list
        setUsers((prev) => {
          // Check if user already exists
          if (prev.find((u) => u.email === newUser.email)) {
            return prev;
          }
          return [...prev, newUser];
        });

        // Auto-select the newly added user
        setSelectedUserIds((prev) => {
          if (prev.includes(newUser.id)) {
            return prev;
          }
          return [...prev, newUser.id];
        });

        // Clear search
        setSearchQuery('');
      } else {
        const error = await response.json();
        console.error('Error adding user by email:', error);
        alert(`Error: ${error.error || 'Failed to add user'}`);
      }
    } catch (error) {
      console.error('Error adding user by email:', error);
      alert('Failed to add user by email');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddUsers = async () => {
    if (selectedUserIds.length === 0) return;

    setIsAdding(true);
    try {
      await onAddUsers(selectedUserIds);
      setSelectedUserIds([]);
      setSearchQuery('');
      onClose();
    } catch (error) {
      console.error('Error adding users:', error);
    } finally {
      setIsAdding(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-card rounded-lg shadow-lg w-full max-w-md max-h-[80vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">Add Users to Chat</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Search */}
          <div className="p-4 border-b border-border space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search users or enter Gmail ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={async (e) => {
                  // Allow adding user by email if Enter is pressed and it looks like an email
                  if (e.key === 'Enter' && searchQuery.includes('@')) {
                    e.preventDefault();
                    await handleAddByEmail(searchQuery);
                  }
                }}
                className="pl-9"
              />
            </div>
            {searchQuery.includes('@') && (
              <p className="text-xs text-muted-foreground">
                Press Enter to add by Gmail ID
              </p>
            )}
          </div>

          {/* Users List */}
          <ScrollArea className="flex-1 p-4">
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground text-sm">Loading users...</div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                {searchQuery ? 'No users found' : 'No users available to add'}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredUsers.map((user) => {
                  const isSelected = selectedUserIds.includes(user.id);
                  return (
                    <motion.button
                      key={user.id}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => toggleUser(user.id)}
                      className={cn(
                        'w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left',
                        isSelected
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-accent hover:text-accent-foreground'
                      )}
                    >
                      <div className="relative flex-shrink-0">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar} alt={user.name} />
                          <AvatarFallback>{user.name[0]}</AvatarFallback>
                        </Avatar>
                        <div
                          className={cn(
                            'absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card',
                            user.status === 'online' && 'bg-green-500',
                            user.status === 'offline' && 'bg-gray-400',
                            user.status === 'away' && 'bg-yellow-500',
                            user.status === 'busy' && 'bg-red-500'
                          )}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={cn(
                            'text-sm font-semibold truncate',
                            isSelected ? 'text-primary-foreground' : 'text-foreground'
                          )}
                        >
                          {user.name}
                        </p>
                        <p
                          className={cn(
                            'text-xs truncate',
                            isSelected ? 'text-primary-foreground/70' : 'text-muted-foreground'
                          )}
                        >
                          {user.email}
                        </p>
                      </div>
                      {isSelected && (
                        <div className="flex-shrink-0">
                          <div className="h-6 w-6 rounded-full bg-primary-foreground text-primary flex items-center justify-center">
                            <Check className="h-4 w-4" />
                          </div>
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            )}
          </ScrollArea>

          {/* Footer */}
          <div className="p-4 border-t border-border flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {selectedUserIds.length > 0
                ? `${selectedUserIds.length} user${selectedUserIds.length > 1 ? 's' : ''} selected`
                : 'Select users to add'}
            </p>
            <Button
              onClick={handleAddUsers}
              disabled={selectedUserIds.length === 0 || isAdding}
              className="ml-auto"
            >
              {isAdding ? 'Adding...' : 'Add Users'}
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

