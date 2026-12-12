import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combines Tailwind CSS class names with clsx and merges duplicates safely.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format currency with locale.
 */
export function formatCurrency(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Truncate text with ellipsis.
 */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return `${text.slice(0, length)}...`;
}

/**
 * Sleep helper for mocking async network delay in dev/demo.
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Safely retrieves and parses a JSON item from localStorage.
 * 
 * @param {string} key - The localStorage key to retrieve.
 * @param {any} [fallbackValue=null] - The value to return if parsing fails or key doesn't exist.
 * @returns {any} The parsed value, or the fallback value.
 */
export function getSafeJSON<T extends object>(key: string, fallbackValue: T): T  {
  try {
    const item = localStorage.getItem(key);

    // If key doesn't exist in localStorage
    if (item === null) {
      return fallbackValue;
    }

    return JSON.parse(item);
  } catch (error) {
    console.warn(`Error parsing localStorage key "${key}":`, error);
    return fallbackValue;
  }
}
