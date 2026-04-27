import type { RouteMatch, NavigationAdapter } from '../types';

/**
 * React Navigation adapter
 * Compatible with @react-navigation/native v5.x and v6.x
 */

export interface ReactNavigationRef {
  navigate(name: string, params?: any): void;
  isReady(): boolean;
}

/**
 * Create a navigation adapter for React Navigation
 * @param navigationRef - A ref to the navigation container
 * @param screenMapping - Optional mapping from route names to screen names
 */
export function createReactNavigationAdapter(
  navigationRef: React.RefObject<ReactNavigationRef>,
  screenMapping?: Record<string, string>
): NavigationAdapter {
  return async (match: RouteMatch) => {
    if (!navigationRef.current?.isReady()) {
      console.warn('Navigation is not ready yet');
      return;
    }

    const screenName = screenMapping
      ? screenMapping[match.route.name] || match.route.name
      : match.route.name;

    // Combine path params and query params
    const params = {
      ...match.params,
      ...match.queryParams,
    };

    try {
      navigationRef.current.navigate(screenName, params);
    } catch (error) {
      console.error('Error navigating with React Navigation:', error);
    }
  };
}

/**
 * Helper to create a navigation ref
 * Usage: const navigationRef = createNavigationRef();
 */
export function createNavigationRef(): React.RefObject<ReactNavigationRef> {
  return { current: null } as React.RefObject<ReactNavigationRef>;
}

/**
 * Generate React Navigation linking configuration from deep link config
 * This can be used directly with React Navigation's linking prop
 */
export function generateLinkingConfig(
  schemes: string[],
  prefixes: string[],
  routes: Array<{ path: string; name: string }>
) {
  const screens: Record<string, string> = {};

  routes.forEach((route) => {
    // Convert :param syntax to React Navigation's :param syntax
    screens[route.name] = route.path;
  });

  return {
    prefixes: [...schemes.map((s) => `${s}://`), ...prefixes],
    config: {
      screens,
    },
  };
}
