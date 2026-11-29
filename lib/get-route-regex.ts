import { getParametrizedRoute } from "./get-parametrized-route";
import type { RouteRegex } from "./types";

export function getRouteRegex(normalizedRoute: string): RouteRegex {
	const result = getParametrizedRoute(normalizedRoute);
	const prefix = result.parameterizedRoute.startsWith("(?:") ? "^(?!$)" : "^";

	if ("routeKeys" in result) {
		return {
			re: new RegExp(`${prefix}${result.parameterizedRoute}(?:/)?$`),
			groups: result.groups,
			routeKeys: result.routeKeys,
			namedRegex: `${prefix}${result.namedParameterizedRoute}(?:/)?$`,
		} as const;
	}

	return {
		re: new RegExp(`${prefix}${result.parameterizedRoute}(?:/)?$`),
		groups: result.groups,
	} as const;
}
