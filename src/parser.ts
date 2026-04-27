import type { ParsedURL } from './types';

/**
 * Parses a URL string into structured components
 * Supports both custom schemes (myapp://) and universal links (https://)
 */
export function parseURL(url: string): ParsedURL | null {
  if (!url || typeof url !== 'string') {
    return null;
  }

  try {
    // Handle custom schemes and standard URLs
    const urlPattern = /^([a-zA-Z][a-zA-Z0-9+.-]*):\/\/([^/?#]*)([^?#]*)(\?[^#]*)?(#.*)?$/;
    const match = url.match(urlPattern);

    if (!match) {
      return null;
    }

    const [, scheme, host, path, query = '', fragment = ''] = match;

    // Parse path segments
    const pathSegments = path
      .split('/')
      .filter((segment) => segment.length > 0);

    // Parse query parameters
    const queryParams: Record<string, string | string[]> = {};
    if (query.length > 1) {
      const queryString = query.substring(1); // Remove leading '?'
      const pairs = queryString.split('&');

      pairs.forEach((pair) => {
        const [key, value = ''] = pair.split('=').map(decodeURIComponent);
        if (key) {
          // Handle multiple values for the same key
          if (queryParams[key]) {
            const existing = queryParams[key];
            queryParams[key] = Array.isArray(existing)
              ? [...existing, value]
              : [existing, value];
          } else {
            queryParams[key] = value;
          }
        }
      });
    }

    return {
      scheme,
      host,
      path,
      pathSegments,
      queryParams,
      fragment: fragment ? fragment.substring(1) : null, // Remove leading '#'
      raw: url,
    };
  } catch (error) {
    console.error('Error parsing URL:', error);
    return null;
  }
}

/**
 * Validates if a URL matches any of the configured schemes or prefixes
 */
export function isValidDeepLink(
  url: string,
  schemes: string[],
  prefixes?: string[]
): boolean {
  const parsed = parseURL(url);
  if (!parsed) {
    return false;
  }

  // Check if scheme matches
  const schemeMatches = schemes.some(
    (scheme) => parsed.scheme.toLowerCase() === scheme.toLowerCase()
  );

  if (schemeMatches) {
    return true;
  }

  // Check if URL matches any prefix (for universal links)
  if (prefixes && prefixes.length > 0) {
    return prefixes.some((prefix) =>
      url.toLowerCase().startsWith(prefix.toLowerCase())
    );
  }

  return false;
}

/**
 * Extracts path parameters from a route pattern
 * Example: "/user/:id/posts/:postId" -> ["id", "postId"]
 */
export function extractParamNames(pattern: string): string[] {
  const paramPattern = /:([a-zA-Z_][a-zA-Z0-9_]*)/g;
  const params: string[] = [];
  let match;

  while ((match = paramPattern.exec(pattern)) !== null) {
    params.push(match[1]);
  }

  return params;
}

/**
 * Converts a route pattern to a regex pattern
 * Example: "/user/:id/posts" -> /^\/user\/([^\/]+)\/posts$/
 */
export function patternToRegex(pattern: string, exact: boolean = true): RegExp {
  // Escape special regex characters except for :param syntax
  let regexPattern = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g, '([^/]+)');

  if (exact) {
    regexPattern = `^${regexPattern}$`;
  } else {
    regexPattern = `^${regexPattern}`;
  }

  return new RegExp(regexPattern);
}
