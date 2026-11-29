import type { ParsedParameter } from "./types";

export function parseParameter(rawSegment: string): ParsedParameter {
	let inner = rawSegment;
	const optional = inner.startsWith("[") && inner.endsWith("]");
	if (optional) {
		inner = inner.slice(1, -1);
	}

	const repeat = inner.startsWith("...");
	if (repeat) {
		inner = inner.slice(3);
	}

	return { key: inner, repeat, optional } as const;
}
