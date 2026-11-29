export interface RouteGroup {
	readonly pos: number;
	readonly repeat: boolean;
	readonly optional: boolean;
}

export interface RouteRegex {
	readonly groups: Record<string, RouteGroup>;
	readonly re: RegExp;
	readonly namedRegex?: string;
	readonly routeKeys?: Record<string, string>;
}

export type RouteParams = Record<string, string | string[]>;

export interface RouteMatch {
	readonly matchedRoute: string;
	readonly routeParams: RouteParams;
}

export type RouteMatcher = (path: string) => RouteMatch | null;

export interface ParsedParameter {
	readonly key: string;
	readonly repeat: boolean;
	readonly optional: boolean;
}

export interface ParameterizedRouteResult {
	readonly parameterizedRoute: string;
	readonly groups: Record<string, RouteGroup>;
}

export interface ServerSideRouteResult extends ParameterizedRouteResult {
	readonly namedParameterizedRoute: string;
	readonly routeKeys: Record<string, string>;
}

export interface RouteEntry {
	readonly route: string;
	readonly regex: RouteRegex;
	readonly matcher: (pathname: string) => RouteParams | false;
	readonly priority: number;
}
