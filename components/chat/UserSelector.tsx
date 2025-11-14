/**
 * User Selector Component
 * 
 * Component to select users for creating a new chat
 */

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, UserPlus, Check } from 'lucide-react';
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

interface UserSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUsers: (userIds: string[]) => void;
  currentUserId?: string;
}

export function UserSelector({ isOpen, onClose, onSelectUsers, currentUserId }: UserSelectorProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/users', {
        credentials: 'include',
        cache: 'no-store', // Always fetch fresh data
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
        // Users fetched successfully
      } else {
        console.error('Failed to fetch users:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Optimized filtering with memoization
  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users;
    
    const query = searchQuery.toLowerCase().trim();
    if (!query) return users;
    
    // Fast filter - check email first (most common search)
    return users.filter((user) => {
      const emailMatch = user.email?.toLowerCase().includes(query);
      const nameMatch = user.name?.toLowerCase().includes(query);
      return emailMatch || nameMatch;
    });
  }, [users, searchQuery]);

  const toggleUser = (userId: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleAddByEmail = async (email: string) => {
    if (!email || !email.includes('@')) return;

    const trimmedEmail = email.trim().toLowerCase();
    setIsAddingUser(true);
    try {
      const response = await fetch('/api/users/add-by-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email: trimmedEmail }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        
        // Handle 404 - User not found (user must login first)
        if (response.status === 404) {
          const errorMessage = errorData.error || 'User not found';
          alert(`${errorMessage}\n\nUser must sign in with Google first before they can be added to chat.`);
          setSearchQuery('');
          return;
        }
        
        throw new Error(errorData.error || `Failed to add user: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.user) {
        throw new Error('User data not returned from server');
      }

      const existingUser = data.user;

      // Add to users list (user already exists, just add to list)
      setUsers((prev) => {
        // Check if user already exists in list
        const userInList = prev.find((u) => u.email === existingUser.email || u.id === existingUser.id);
        if (userInList) {
          // Update existing user in list
          return prev.map((u) => (u.email === existingUser.email || u.id === existingUser.id ? existingUser : u));
        }
        // Add existing user to list
        return [...prev, existingUser];
      });

      // Auto-select the newly added user
      setSelectedUserIds((prev) => {
        if (prev.includes(existingUser.id)) {
          return prev;
        }
        return [...prev, existingUser.id];
      });

      // Clear search
      setSearchQuery('');
    } catch (error) {
      console.error('Error adding user by email:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to add user by email';
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsAddingUser(false);
    }
  };

  const handleCreateChat = () => {
    if (selectedUserIds.length > 0) {
      onSelectUsers(selectedUserIds);
      setSelectedUserIds([]);
      setSearchQuery('');
      onClose();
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
              <UserPlus className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">Select Users</h2>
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
                {isAddingUser ? 'Adding user...' : 'Press Enter to add by Gmail ID'}
              </p>
            )}
          </div>

            {/* Users List */}
            <ScrollArea className="flex-1 p-4">
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground text-sm">Loading users...</div>
              ) : isAddingUser ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                  Adding user...
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  {searchQuery ? 'No users found' : 'No users available'}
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
                : 'Select users to start chat'}
            </p>
            <Button
              onClick={handleCreateChat}
              disabled={selectedUserIds.length === 0}
              className="ml-auto"
            >
              Create Chat
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

