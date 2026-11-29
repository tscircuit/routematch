import { getRouteRegex } from "./get-route-regex";

export function isValidRoute(route: string): boolean {
	try {
		getRouteRegex(route);
		return true;
	} catch {
		return false;
	}
}
