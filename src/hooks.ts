import { useEffect, useRef } from 'react';
import type { LinkHandlerOptions, NavigationAdapter, DeepLinkHandler } from './types';
import { createDeepLinkHandler } from './handlers';

/**
 * React hook to easily set up deep link handling
 * @param options Deep link configuration options
 * @param navigationAdapter Navigation adapter function
 * @returns The deep link handler instance
 */
export function useDeepLinkHandler(
  options: LinkHandlerOptions,
  navigationAdapter: NavigationAdapter
): DeepLinkHandler | null {
  const handlerRef = useRef<DeepLinkHandler | null>(null);

  useEffect(() => {
    // Create handler if it doesn't exist
    if (!handlerRef.current) {
      handlerRef.current = createDeepLinkHandler(options);
    }

    // Initialize with navigation adapter
    handlerRef.current.initialize(navigationAdapter);

    // Cleanup on unmount
    return () => {
      if (handlerRef.current) {
        handlerRef.current.destroy();
      }
    };
  }, [navigationAdapter]);

  return handlerRef.current;
}

/**
 * Hook to track deep link events
 * @param onColdStart Callback for cold start events
 * @param onWarmStart Callback for warm start events
 */
export function useDeepLinkEvents(
  onColdStart?: (url: string) => void,
  onWarmStart?: (url: string) => void
) {
  useEffect(() => {
    // Store callbacks in refs to avoid recreating handler
    const callbacks = {
      onColdStart,
      onWarmStart,
    };

    return () => {
      // Cleanup if needed
    };
  }, [onColdStart, onWarmStart]);
}
