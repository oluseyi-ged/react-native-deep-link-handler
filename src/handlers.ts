import { Linking, AppState, AppStateStatus } from 'react-native';
import type { LinkHandlerOptions, RouteMatch, NavigationAdapter } from './types';
import { DeepLinkRouter } from './router';
import { isValidDeepLink } from './parser';

export class DeepLinkHandler {
  private router: DeepLinkRouter;
  private config: LinkHandlerOptions;
  private navigationAdapter?: NavigationAdapter;
  private isInitialized = false;
  private pendingLink: string | null = null;
  private appStateSubscription?: any;

  constructor(options: LinkHandlerOptions) {
    this.config = options;
    this.router = new DeepLinkRouter(
      options.config.routes,
      options.config.onLinkNotMatched
    );
  }

  /**
   * Initialize the deep link handler
   * This should be called once when the app starts
   */
  async initialize(navigationAdapter: NavigationAdapter): Promise<void> {
    if (this.isInitialized) {
      console.warn('DeepLinkHandler is already initialized');
      return;
    }

    this.navigationAdapter = navigationAdapter;
    this.isInitialized = true;

    // Handle cold start (app opened from a link)
    const initialUrl = await Linking.getInitialURL();
    if (initialUrl) {
      await this.handleColdStart(initialUrl);
    }

    // Listen for warm start (app already running)
    Linking.addEventListener('url', this.handleWarmStart);

    // Listen for app state changes to handle background->foreground
    this.appStateSubscription = AppState.addEventListener(
      'change',
      this.handleAppStateChange
    );
  }

  /**
   * Clean up listeners
   */
  destroy(): void {
    Linking.removeAllListeners('url');
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
    }
    this.isInitialized = false;
  }

  /**
   * Handle cold start deep link
   */
  private handleColdStart = async (url: string): Promise<void> => {
    if (!this.isValidLink(url)) {
      return;
    }

    const match = await this.router.matchAndValidate(url);

    if (this.config.onColdStart) {
      this.config.onColdStart(url, match);
    }

    if (match && this.navigationAdapter) {
      await this.navigationAdapter(match);
    }
  };

  /**
   * Handle warm start deep link
   */
  private handleWarmStart = async (event: { url: string }): Promise<void> => {
    const { url } = event;

    if (!this.isValidLink(url)) {
      return;
    }

    const match = await this.router.matchAndValidate(url);

    if (this.config.onWarmStart) {
      this.config.onWarmStart(url, match);
    }

    if (match && this.navigationAdapter) {
      await this.navigationAdapter(match);
    }
  };

  /**
   * Handle app state changes
   */
  private handleAppStateChange = (nextAppState: AppStateStatus): void => {
    if (nextAppState === 'active' && this.pendingLink) {
      this.handleWarmStart({ url: this.pendingLink });
      this.pendingLink = null;
    }
  };

  /**
   * Validate if a URL is a valid deep link
   */
  private isValidLink(url: string): boolean {
    return isValidDeepLink(
      url,
      this.config.config.schemes,
      this.config.config.prefixes
    );
  }

  /**
   * Manually handle a deep link
   */
  async handleLink(url: string): Promise<void> {
    if (!this.isValidLink(url)) {
      console.warn('Invalid deep link:', url);
      return;
    }

    const match = await this.router.matchAndValidate(url);

    if (match && this.navigationAdapter) {
      await this.navigationAdapter(match);
    }
  }

  /**
   * Get the router instance
   */
  getRouter(): DeepLinkRouter {
    return this.router;
  }

  /**
   * Store a link for deferred handling
   * Useful when the app is not ready to handle the link yet
   */
  setPendingLink(url: string): void {
    this.pendingLink = url;
  }

  /**
   * Get the pending link
   */
  getPendingLink(): string | null {
    return this.pendingLink;
  }

  /**
   * Clear the pending link
   */
  clearPendingLink(): void {
    this.pendingLink = null;
  }
}

/**
 * Create a deep link handler instance
 */
export function createDeepLinkHandler(
  options: LinkHandlerOptions
): DeepLinkHandler {
  return new DeepLinkHandler(options);
}
