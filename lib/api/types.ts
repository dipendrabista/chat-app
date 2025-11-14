/**
 * API Response Types
 * 
 * Shared types for API responses
 */

export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  hasMore: boolean;
  nextCursor?: string;
  total?: number;
}

export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
}

