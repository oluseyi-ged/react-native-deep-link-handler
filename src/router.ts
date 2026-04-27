import type { RouteConfig, RouteMatch, RouteParams, ParsedURL } from './types';
import { parseURL, extractParamNames, patternToRegex } from './parser';

/**
 * Matches a parsed URL against a route configuration
 */
export function matchRoute(
  parsed: ParsedURL,
  route: RouteConfig
): RouteMatch | null {
  const regex = patternToRegex(route.path, route.exact ?? true);
  const match = parsed.path.match(regex);

  if (!match) {
    return null;
  }

  // Extract parameter names and values
  const paramNames = extractParamNames(route.path);
  const params: RouteParams = {};

  paramNames.forEach((name, index) => {
    params[name] = match[index + 1]; // match[0] is the full match
  });

  return {
    route,
    params,
    queryParams: parsed.queryParams,
  };
}

/**
 * Finds the first matching route for a given URL
 */
export function findMatchingRoute(
  url: string,
  routes: RouteConfig[]
): RouteMatch | null {
  const parsed = parseURL(url);

  if (!parsed) {
    return null;
  }

  // Try to match each route in order
  for (const route of routes) {
    const match = matchRoute(parsed, route);
    if (match) {
      return match;
    }
  }

  return null;
}

/**
 * Validates if a route match can be navigated to
 * Runs the beforeNavigate guard if defined
 */
export async function canNavigate(match: RouteMatch): Promise<boolean> {
  if (!match.route.beforeNavigate) {
    return true;
  }

  try {
    const result = await match.route.beforeNavigate(match.params);
    return result;
  } catch (error) {
    console.error('Error in beforeNavigate guard:', error);
    return false;
  }
}

/**
 * Router class to manage route matching and navigation
 */
export class DeepLinkRouter {
  private routes: RouteConfig[] = [];
  private onNotMatched?: (url: string) => void;

  constructor(
    routes: RouteConfig[],
    onNotMatched?: (url: string) => void
  ) {
    this.routes = routes;
    this.onNotMatched = onNotMatched;
  }

  /**
   * Add a new route to the router
   */
  addRoute(route: RouteConfig): void {
    this.routes.push(route);
  }

  /**
   * Remove a route by name
   */
  removeRoute(name: string): void {
    this.routes = this.routes.filter((route) => route.name !== name);
  }

  /**
   * Get all registered routes
   */
  getRoutes(): RouteConfig[] {
    return [...this.routes];
  }

  /**
   * Match a URL against registered routes
   */
  match(url: string): RouteMatch | null {
    const match = findMatchingRoute(url, this.routes);

    if (!match && this.onNotMatched) {
      this.onNotMatched(url);
    }

    return match;
  }

  /**
   * Match and validate a URL
   */
  async matchAndValidate(url: string): Promise<RouteMatch | null> {
    const match = this.match(url);

    if (!match) {
      return null;
    }

    const isValid = await canNavigate(match);
    return isValid ? match : null;
  }
}
