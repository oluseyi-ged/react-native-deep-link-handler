// Core exports
export { parseURL, isValidDeepLink, extractParamNames, patternToRegex } from './parser';
export { DeepLinkRouter, matchRoute, findMatchingRoute, canNavigate } from './router';
export { DeepLinkHandler, createDeepLinkHandler } from './handlers';
export {
  DeepLinkBuilder,
  createDeepLinkBuilder,
  buildDeepLink,
} from './builder';

// Hooks exports
export { useDeepLinkHandler, useDeepLinkEvents } from './hooks';

// Adapter exports
export {
  createReactNavigationAdapter,
  createNavigationRef,
  generateLinkingConfig,
} from './adapters/react-navigation';
export {
  createExpoRouterAdapter,
  buildExpoRouterHref,
} from './adapters/expo-router';

// Type exports
export type {
  ParsedURL,
  RouteParams,
  RouteMatch,
  RouteConfig,
  DeepLinkConfig,
  LinkHandlerOptions,
  NavigationAdapter,
} from './types';

export type {
  ReactNavigationRef,
} from './adapters/react-navigation';

export type {
  ExpoRouter,
} from './adapters/expo-router';
