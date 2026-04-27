import type { RouteMatch, NavigationAdapter } from '../types';

/**
 * Expo Router adapter
 * Compatible with expo-router v2.x and v3.x
 */

export interface ExpoRouter {
  push(href: string): void;
  navigate(href: string): void;
  replace(href: string): void;
}

/**
 * Create a navigation adapter for Expo Router
 * @param router - The router instance from 'expo-router'
 * @param navigationType - Type of navigation to use (push, navigate, replace)
 */
export function createExpoRouterAdapter(
  router: ExpoRouter,
  navigationType: 'push' | 'navigate' | 'replace' = 'navigate'
): NavigationAdapter {
  return async (match: RouteMatch) => {
    try {
      // Build the href with params
      let href = match.route.path;

      // Replace path params
      Object.entries(match.params).forEach(([key, value]) => {
        if (value !== undefined) {
          href = href.replace(`:${key}`, value);
        }
      });

      // Add query params
      if (Object.keys(match.queryParams).length > 0) {
        const queryString = Object.entries(match.queryParams)
          .map(([key, value]) => {
            if (Array.isArray(value)) {
              return value
                .map((v) => `${encodeURIComponent(key)}=${encodeURIComponent(v)}`)
                .join('&');
            }
            return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
          })
          .join('&');
        href += `?${queryString}`;
      }

      // Navigate based on type
      switch (navigationType) {
        case 'push':
          router.push(href);
          break;
        case 'replace':
          router.replace(href);
          break;
        default:
          router.navigate(href);
      }
    } catch (error) {
      console.error('Error navigating with Expo Router:', error);
    }
  };
}

/**
 * Build an Expo Router href from a route match
 * Useful for manual navigation or linking
 */
export function buildExpoRouterHref(match: RouteMatch): string {
  let href = match.route.path;

  // Replace path params
  Object.entries(match.params).forEach(([key, value]) => {
    if (value !== undefined) {
      href = href.replace(`:${key}`, value);
    }
  });

  // Add query params
  if (Object.keys(match.queryParams).length > 0) {
    const queryString = Object.entries(match.queryParams)
      .map(([key, value]) => {
        if (Array.isArray(value)) {
          return value
            .map((v) => `${encodeURIComponent(key)}=${encodeURIComponent(v)}`)
            .join('&');
        }
        return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
      })
      .join('&');
    href += `?${queryString}`;
  }

  return href;
}
