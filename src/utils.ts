/**
 * Utility functions for deep link handling
 */

/**
 * Validates if a URL string is well-formed
 */
export function isValidURL(url: string): boolean {
  if (!url || typeof url !== 'string') {
    return false;
  }

  try {
    // Basic URL validation
    const urlPattern = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\/.+/;
    return urlPattern.test(url);
  } catch {
    return false;
  }
}

/**
 * Normalizes a URL by removing trailing slashes and converting to lowercase
 */
export function normalizeURL(url: string): string {
  let normalized = url.trim();

  // Remove trailing slash
  if (normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }

  return normalized;
}

/**
 * Extracts the domain from a URL
 */
export function extractDomain(url: string): string | null {
  try {
    const match = url.match(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\/([^/?#]*)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

/**
 * Checks if a URL matches a given prefix
 */
export function matchesPrefix(url: string, prefix: string): boolean {
  const normalizedUrl = normalizeURL(url.toLowerCase());
  const normalizedPrefix = normalizeURL(prefix.toLowerCase());
  return normalizedUrl.startsWith(normalizedPrefix);
}

/**
 * Debounce function to prevent rapid successive calls
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

/**
 * Safely parse JSON with error handling
 */
export function safeJSONParse<T = any>(jsonString: string): T | null {
  try {
    return JSON.parse(jsonString);
  } catch {
    return null;
  }
}

/**
 * Create a delay promise
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts?: number;
    initialDelay?: number;
    maxDelay?: number;
    backoffFactor?: number;
  } = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    initialDelay = 100,
    maxDelay = 5000,
    backoffFactor = 2,
  } = options;

  let lastError: Error | undefined;
  let currentDelay = initialDelay;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt === maxAttempts) {
        break;
      }

      await delay(Math.min(currentDelay, maxDelay));
      currentDelay *= backoffFactor;
    }
  }

  throw lastError || new Error('Max retry attempts reached');
}
