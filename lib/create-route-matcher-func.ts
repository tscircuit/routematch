import type { RouteParams, RouteRegex } from "./types";

export function createRouteMatcherFunc(routeRegex: RouteRegex) {
	const { re, groups } = routeRegex;

	return (pathname: string): RouteParams | false => {
		const routeMatch = re.exec(pathname);
		if (!routeMatch) {
			return false;
		}

		const params: RouteParams = {};
		for (const [slugName, group] of Object.entries(groups)) {
			const match = routeMatch[group.pos];
			if (match === undefined) continue;
			if (match.includes("/")) {
				const parts: string[] = [];
				for (const rawPart of match.split("/")) {
					try {
						parts.push(decodeURIComponent(rawPart));
					} catch {
						throw new Error(`Failed to decode parameter: ${rawPart}`);
					}
				}
				params[slugName] = parts;
			} else {
				let decoded: string;
				try {
					decoded = decodeURIComponent(match);
				} catch {
					throw new Error(`Failed to decode parameter: ${match}`);
				}
				params[slugName] = group.repeat ? [decoded] : decoded;
			}
		}

		return params;
	};
}
