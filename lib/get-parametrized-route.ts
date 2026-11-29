import { parseParameter } from "./parse-parameter";
import type {
	ParameterizedRouteResult,
	RouteGroup,
	ServerSideRouteResult,
} from "./types";

export function getParametrizedRoute(
	route: string,
): ParameterizedRouteResult | ServerSideRouteResult {
	const segments = (route.replace(/\/$/, "") || "/").slice(1).split("/");
	const groups: Record<string, RouteGroup> = {};
	let groupIndex = 1;

	const parameterizedParts: string[] = [];
	for (const segment of segments) {
		if (segment.startsWith("[") && segment.endsWith("]")) {
			const { key, optional, repeat } = parseParameter(segment.slice(1, -1));
			groups[key] = { pos: groupIndex++, repeat, optional };
			if (repeat) {
				parameterizedParts.push(optional ? "(?:/(.+?))?" : "/(.+?)");
			} else {
				parameterizedParts.push(optional ? "(?:/([^/]+?))?" : "/([^/]+?)");
			}
		} else {
			const escaped = segment.replace(/[|\\{}()[\]^$+*?.-]/g, "\\$&");
			parameterizedParts.push(`/${escaped}`);
		}
	}
	const parameterizedRoute = parameterizedParts.join("");

	if (!("window" in globalThis)) {
		let routeKeyCharCode = 97;
		let routeKeyCharLength = 1;
		const routeKeys: Record<string, string> = {};
		const namedParts: string[] = [];

		for (const segment of segments) {
			if (segment.startsWith("[") && segment.endsWith("]")) {
				const { key, optional, repeat } = parseParameter(segment.slice(1, -1));
				let cleanedKey = key.replace(/\W/g, "");
				let invalidKey = cleanedKey.length === 0 || cleanedKey.length > 30;
				if (!Number.isNaN(Number.parseInt(cleanedKey.substring(0, 1), 10))) {
					invalidKey = true;
				}
				if (invalidKey) {
					let generatedKey = "";
					for (let i = 0; i < routeKeyCharLength; i++) {
						generatedKey += String.fromCharCode(routeKeyCharCode);
						routeKeyCharCode++;
						if (routeKeyCharCode > 122) {
							routeKeyCharLength++;
							routeKeyCharCode = 97;
						}
					}
					cleanedKey = generatedKey;
				}
				routeKeys[cleanedKey] = key;
				if (repeat) {
					namedParts.push(
						optional ? `(?:/(?<${cleanedKey}>.+?))?` : `/(?<${cleanedKey}>.+?)`,
					);
				} else {
					namedParts.push(
						optional
							? `(?:/(?<${cleanedKey}>[^/]+?))?`
							: `/(?<${cleanedKey}>[^/]+?)`,
					);
				}
			} else {
				const escaped = segment.replace(/[|\\{}()[\]^$+*?.-]/g, "\\$&");
				namedParts.push(`/${escaped}`);
			}
		}

		return {
			parameterizedRoute,
			namedParameterizedRoute: namedParts.join(""),
			groups,
			routeKeys,
		} as const;
	}

	return {
		parameterizedRoute,
		groups,
	} as const;
}
