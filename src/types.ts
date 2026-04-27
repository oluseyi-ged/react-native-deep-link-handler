export interface ParsedURL {
  scheme: string;
  host: string;
  path: string;
  pathSegments: string[];
  queryParams: Record<string, string | string[]>;
  fragment: string | null;
  raw: string;
}

export interface RouteParams {
  [key: string]: string | undefined;
}

export interface RouteMatch {
  route: RouteConfig;
  params: RouteParams;
  queryParams: Record<string, string | string[]>;
}

export interface RouteConfig {
  path: string;
  name: string;
  exact?: boolean;
  beforeNavigate?: (params: RouteParams) => Promise<boolean> | boolean;
}

export interface DeepLinkConfig {
  schemes: string[];
  prefixes?: string[];
  routes: RouteConfig[];
  onLinkNotMatched?: (url: string) => void;
}

export interface LinkHandlerOptions {
  config: DeepLinkConfig;
  onColdStart?: (url: string, match: RouteMatch | null) => void;
  onWarmStart?: (url: string, match: RouteMatch | null) => void;
}

export type NavigationAdapter = (match: RouteMatch) => void | Promise<void>;
