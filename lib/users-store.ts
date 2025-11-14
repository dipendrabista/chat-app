/**
 * Users Store
 * 
 * In-memory store for logged-in users
 * In production, replace with database (PostgreSQL, MongoDB, etc.)
 */

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  status: 'online' | 'offline' | 'away' | 'busy';
  lastSeen?: Date;
}

// In-memory store for logged-in users
const usersStore = new Map<string, User>();

/**
 * Add or update user in store
 */
export function addUser(user: User) {
  const userId = user.id || user.email;
  if (userId) {
    usersStore.set(userId, {
      ...user,
      id: userId,
      status: user.status || 'online',
      lastSeen: new Date(),
    });
  }
}

/**
 * Get user by ID
 */
export function getUser(userId: string): User | undefined {
  return usersStore.get(userId);
}

/**
 * Get all users (excluding current user)
 */
export function getAllUsers(currentUserId?: string): User[] {
  const allUsers = Array.from(usersStore.values());
  
  if (currentUserId) {
    return allUsers.filter((user) => user.id !== currentUserId && user.email !== currentUserId);
  }
  
  return allUsers;
}

/**
 * Get user by email
 */
export function getUserByEmail(email: string): User | undefined {
  for (const user of usersStore.values()) {
    if (user.email === email) {
      return user;
    }
  }
  return undefined;
}

/**
 * Update user status
 */
export function updateUserStatus(userId: string, status: User['status']) {
  const user = usersStore.get(userId);
  if (user) {
    user.status = status;
    user.lastSeen = new Date();
    usersStore.set(userId, user);
  }
}

/**
 * Remove user from store
 */
export function removeUser(userId: string) {
  usersStore.delete(userId);
}

/**
 * Check if user exists
 */
export function userExists(userId: string): boolean {
  return usersStore.has(userId);
}

