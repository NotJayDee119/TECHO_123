// Helper utilities for SharedSpace Platform

// Generate unique IDs
export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
};

// Generate Booking ID in format BK-YYYY-XXXXX
export const generateBookingId = (): string => {
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000);
  return `BK-${year}-${random}`;
};

// Generate review token
export const generateReviewToken = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 16; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
};

// Format date to readable string
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// Format date to month and year
export const formatMonthYear = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
  });
};

// Format currency
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
  }).format(amount);
};

// Calculate average rating
export const calculateAverageRating = (ratings: Record<string, number>): number => {
  const values = Object.values(ratings);
  if (values.length === 0) return 0;
  const sum = values.reduce((acc, val) => acc + val, 0);
  return Math.round((sum / values.length) * 10) / 10;
};

// Validate email
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone (Philippine format)
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^(\+63|0)?9\d{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

// Word count for review validation
export const getWordCount = (text: string): number => {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
};

// Check if review has minimum word count
export const hasMinimumWords = (text: string, minimum: number = 30): boolean => {
  return getWordCount(text) >= minimum;
};

// Check for suspicious content (external links, contact info)
export const detectSuspiciousContent = (text: string): { hasLinks: boolean; hasContactInfo: boolean } => {
  const urlRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)/gi;
  const phoneRegex = /(\+?\d{10,})|(\d{3}[-.\s]?\d{3}[-.\s]?\d{4})/g;
  const emailRegex = /[^\s@]+@[^\s@]+\.[^\s@]+/g;

  return {
    hasLinks: urlRegex.test(text),
    hasContactInfo: phoneRegex.test(text) || emailRegex.test(text),
  };
};

// Remove suspicious content from text
export const sanitizeReviewText = (text: string): string => {
  let sanitized = text;
  // Remove URLs
  sanitized = sanitized.replace(/(https?:\/\/[^\s]+)|(www\.[^\s]+)/gi, '[link removed]');
  // Remove phone numbers
  sanitized = sanitized.replace(/(\+?\d{10,})|(\d{3}[-.\s]?\d{3}[-.\s]?\d{4})/g, '[contact removed]');
  // Remove emails
  sanitized = sanitized.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email removed]');
  return sanitized;
};

// Get initials from name
export const getInitials = (firstName: string, lastName: string): string => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
};

// Get display name for review (First name + Last initial)
export const getReviewDisplayName = (firstName: string, lastName: string): string => {
  return `${firstName} ${lastName.charAt(0)}.`;
};

// Check if date is within window (for token expiration, flag window, etc.)
export const isWithinWindow = (dateString: string, windowDays: number): boolean => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  return diffDays <= windowDays;
};

// Check if token is expired (14 days)
export const isTokenExpired = (expiresAt: string): boolean => {
  return new Date(expiresAt) < new Date();
};

// Get days remaining
export const getDaysRemaining = (expiresAt: string): number => {
  const expires = new Date(expiresAt);
  const now = new Date();
  const diffTime = expires.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
};

// LocalStorage helpers
export const storage = {
  get: <T>(key: string, defaultValue: T): T => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },
  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  },
  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  },
};
