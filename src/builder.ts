import type { RouteParams } from './types';

/**
 * Deep link builder utility
 */
export class DeepLinkBuilder {
  private scheme: string;
  private host: string;

  constructor(scheme: string, host: string = '') {
    this.scheme = scheme;
    this.host = host;
  }

  /**
   * Build a deep link URL from a path template and params
   * @example
   * builder.build('/user/:id/posts/:postId', { id: '123', postId: '456' })
   * // Returns: 'myapp://example.com/user/123/posts/456'
   */
  build(
    pathTemplate: string,
    params?: RouteParams,
    queryParams?: Record<string, string | number | boolean>
  ): string {
    let path = pathTemplate;

    // Replace path parameters
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          path = path.replace(`:${key}`, encodeURIComponent(value));
        }
      });
    }

    // Check if any params weren't replaced
    const unreplacedParams = path.match(/:([a-zA-Z_][a-zA-Z0-9_]*)/g);
    if (unreplacedParams) {
      console.warn(
        `Some path parameters were not provided: ${unreplacedParams.join(', ')}`
      );
    }

    // Build base URL
    let url = `${this.scheme}://${this.host}${path}`;

    // Add query parameters
    if (queryParams && Object.keys(queryParams).length > 0) {
      const queryString = Object.entries(queryParams)
        .map(
          ([key, value]) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`
        )
        .join('&');
      url += `?${queryString}`;
    }

    return url;
  }

  /**
   * Build a deep link with only query parameters (no path params)
   */
  buildWithQuery(
    path: string,
    queryParams: Record<string, string | number | boolean>
  ): string {
    return this.build(path, undefined, queryParams);
  }

  /**
   * Set a new scheme
   */
  setScheme(scheme: string): void {
    this.scheme = scheme;
  }

  /**
   * Set a new host
   */
  setHost(host: string): void {
    this.host = host;
  }

  /**
   * Get the current scheme
   */
  getScheme(): string {
    return this.scheme;
  }

  /**
   * Get the current host
   */
  getHost(): string {
    return this.host;
  }
}

/**
 * Create a deep link builder instance
 */
export function createDeepLinkBuilder(
  scheme: string,
  host: string = ''
): DeepLinkBuilder {
  return new DeepLinkBuilder(scheme, host);
}

/**
 * Quick utility to build a deep link without creating a builder instance
 */
export function buildDeepLink(
  scheme: string,
  host: string,
  path: string,
  params?: RouteParams,
  queryParams?: Record<string, string | number | boolean>
): string {
  const builder = new DeepLinkBuilder(scheme, host);
  return builder.build(path, params, queryParams);
}
