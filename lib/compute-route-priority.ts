import type { RouteRegex } from "./types";

export function computeRoutePriority(route: string, regex: RouteRegex): number {
	const trimmed = route.replace(/\/$/, "") || "/";
	const segments = trimmed === "/" ? [] : trimmed.slice(1).split("/");
	let staticCount = 0;
	for (const segment of segments) {
		if (!(segment.startsWith("[") && segment.endsWith("]"))) {
			staticCount++;
		}
	}

	const groupList = Object.values(regex.groups);
	const paramCount = groupList.length;
	let optionalCount = 0;
	let hasWildcard = false;
	for (const group of groupList) {
		if (group.optional) optionalCount++;
		if (group.repeat) hasWildcard = true;
	}

	return (
		(hasWildcard ? -10000 : 0) +
		staticCount * 100 -
		paramCount * 10 -
		optionalCount
	);
}
