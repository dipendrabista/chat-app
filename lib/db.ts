/**
 * Database Client
 * 
 * Prisma client for database operations
 * Fallback to in-memory store if database not configured
 */

import { PrismaClient } from '@prisma/client';

// Global Prisma client instance
let prisma: PrismaClient | null = null;

// Check if database is configured
const isDatabaseConfigured = () => {
  return !!process.env.DATABASE_URL;
};

// Track if database connection has failed
let databaseConnectionFailed = false;

// Get Prisma client (or null if not configured or connection failed)
export function getPrismaClient(): PrismaClient | null {
  // If database connection previously failed, skip trying again
  if (databaseConnectionFailed) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return null;
  }

  if (!prisma) {
    try {
      // Disable Prisma logging if connection previously failed
      prisma = new PrismaClient({
        log: [],
        errorFormat: 'minimal',
      });
    } catch (error) {
      console.warn('Failed to initialize Prisma client, using in-memory store');
      databaseConnectionFailed = true;
      return null;
    }
  }

  return prisma;
}

// User operations
export const userDb = {
  async createOrUpdate(user: {
    email: string;
    name: string;
    avatar?: string;
    status?: string;
  }) {
    const client = getPrismaClient();
    if (!client) {
      // Fallback to in-memory store
      const { addUser } = await import('@/lib/users-store');
      addUser({
        id: user.email,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        status: (user.status as any) || 'online',
      });
      return { id: user.email, ...user };
    }

    try {
      return await client.user.upsert({
        where: { email: user.email },
        update: {
          name: user.name,
          avatar: user.avatar,
          status: user.status || 'online',
          lastSeen: new Date(),
        },
        create: {
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          status: user.status || 'online',
          lastSeen: new Date(),
        },
      });
    } catch (error: any) {
      // If database connection fails, mark as failed and fallback to in-memory store
      if (error?.code === 'P1001' || 
          error?.message?.includes('Authentication failed') || 
          error?.message?.includes('database server') ||
          error?.name === 'PrismaClientInitializationError') {
        // Only log once to avoid spam
        if (!databaseConnectionFailed) {
          console.warn('Database connection failed, using in-memory store for all operations');
        }
        databaseConnectionFailed = true;
        // Disable Prisma client completely
        if (prisma) {
          try {
            (prisma as any).$disconnect?.().catch(() => {});
          } catch (e) {
            // Ignore disconnect errors
          }
          prisma = null;
        }
      }
      const { addUser } = await import('@/lib/users-store');
      addUser({
        id: user.email,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        status: (user.status as any) || 'online',
      });
      return { id: user.email, ...user };
    }
  },

  async getAll(currentUserId?: string) {
    // If database connection previously failed, skip database immediately
    if (databaseConnectionFailed) {
      const { getAllUsers } = await import('@/lib/users-store');
      return getAllUsers(currentUserId);
    }

    const client = getPrismaClient();
    if (!client) {
      // Fallback to in-memory store
      const { getAllUsers } = await import('@/lib/users-store');
      return getAllUsers(currentUserId);
    }

    try {
      const users = await client.user.findMany({
        where: currentUserId
          ? {
              NOT: {
                OR: [{ id: currentUserId }, { email: currentUserId }],
              },
            }
          : undefined,
        orderBy: { name: 'asc' },
      });

      return users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || undefined,
        status: user.status as 'online' | 'offline' | 'away' | 'busy',
      }));
    } catch (error: any) {
      // If database connection fails, mark as failed and fallback to in-memory store
      if (error?.code === 'P1001' || error?.message?.includes('Authentication failed') || error?.message?.includes('database server')) {
        databaseConnectionFailed = true;
      }
      const { getAllUsers } = await import('@/lib/users-store');
      return getAllUsers(currentUserId);
    }
  },

  async getByEmail(email: string) {
    const client = getPrismaClient();
    if (!client) {
      // Fallback to in-memory store
      const { getUserByEmail } = await import('@/lib/users-store');
      return getUserByEmail(email);
    }

    try {
      const user = await client.user.findUnique({
        where: { email },
      });

      if (!user) return null;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || undefined,
        status: user.status as 'online' | 'offline' | 'away' | 'busy',
      };
    } catch (error: any) {
      // If database connection fails, mark as failed and fallback to in-memory store
      if (error?.code === 'P1001' || error?.message?.includes('Authentication failed') || error?.message?.includes('database server')) {
        databaseConnectionFailed = true;
      }
      const { getUserByEmail } = await import('@/lib/users-store');
      return getUserByEmail(email);
    }
  },

  async removeUser(userId: string) {
    const client = getPrismaClient();
    if (!client) {
      // Fallback to in-memory store
      const { removeUser } = await import('@/lib/users-store');
      removeUser(userId);
      return;
    }

    try {
      // Update user status to offline instead of deleting
      // (In production, you might want to keep user records)
      await client.user.update({
        where: { id: userId },
        data: { status: 'offline', lastSeen: new Date() },
      }).catch(() => {
        // If update fails, try by email
        return client.user.updateMany({
          where: { email: userId },
          data: { status: 'offline', lastSeen: new Date() },
        });
      });
    } catch (error: any) {
      // If database connection fails, mark as failed and fallback to in-memory store
      if (error?.code === 'P1001' || error?.message?.includes('Authentication failed') || error?.message?.includes('database server')) {
        databaseConnectionFailed = true;
      }
      const { removeUser } = await import('@/lib/users-store');
      removeUser(userId);
    }
  },
};

