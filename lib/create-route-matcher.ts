import { computeRoutePriority } from "./compute-route-priority";
import { createRouteMatcherFunc } from "./create-route-matcher-func";
import { getRouteRegex } from "./get-route-regex";
import type { RouteEntry, RouteMatch, RouteMatcher } from "./types";

export function createRouteMatcher(routes: readonly string[]): RouteMatcher {
	if (!Array.isArray(routes) || routes.length === 0) {
		throw new Error("Routes array cannot be empty");
	}

	const routeEntries: RouteEntry[] = routes.map((route) => {
		if (typeof route !== "string") {
			throw new Error("All routes must be strings");
		}

		const regex = getRouteRegex(route);
		const matcher = createRouteMatcherFunc(regex);
		const priority = computeRoutePriority(route, regex);

		return {
			route,
			regex,
			matcher,
			priority,
		} as const;
	});

	routeEntries.sort((a, b) => b.priority - a.priority);

	return (path: string): RouteMatch | null => {
		if (typeof path !== "string" || !path.startsWith("/")) {
			return null;
		}

		for (const entry of routeEntries) {
			const params = entry.matcher(path);
			if (params !== false) {
				return {
					matchedRoute: entry.route,
					routeParams: params,
				};
			}
		}

		return null;
	};
}
