import { getRouteRegex } from "./get-route-regex";

export function getRouteParameters(route: string): string[] {
	try {
		const regex = getRouteRegex(route);
		return Object.keys(regex.groups);
	} catch {
		return [];
	}
}
