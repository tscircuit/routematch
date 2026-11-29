import { test, expect, describe } from "bun:test";
import createRouteMatcher, { isValidRoute, getRouteParameters } from "./index";

describe("createRouteMatcher", () => {
	test("should match exact routes", () => {
		const routeMatcher = createRouteMatcher(["/health", "/api/nested"]);

		expect(routeMatcher("/health")).toEqual({
			matchedRoute: "/health",
			routeParams: {},
		});

		expect(routeMatcher("/api/nested")).toEqual({
			matchedRoute: "/api/nested",
			routeParams: {},
		});

		expect(routeMatcher("/nonexistent")).toBe(null);
	});

	test("should match dynamic routes with single parameters", () => {
		const routeMatcher = createRouteMatcher([
			"/api/items/[item_name]",
			"/api/[someslug]/list",
		]);

		expect(routeMatcher("/api/items/someitem")).toEqual({
			matchedRoute: "/api/items/[item_name]",
			routeParams: { item_name: "someitem" },
		});

		expect(routeMatcher("/api/someslug/list")).toEqual({
			matchedRoute: "/api/[someslug]/list",
			routeParams: { someslug: "someslug" },
		});
	});

	test("should match routes with multiple parameters", () => {
		const routeMatcher = createRouteMatcher([
			"/api/[slug1]/deepnest/[slug2]/image.png",
		]);

		expect(routeMatcher("/api/slug1/deepnest/slug2/image.png")).toEqual({
			matchedRoute: "/api/[slug1]/deepnest/[slug2]/image.png",
			routeParams: {
				slug1: "slug1",
				slug2: "slug2",
			},
		});
	});

	test("should match catch-all routes", () => {
		const routeMatcher = createRouteMatcher([
			"/api/[someslug]/greetings/[...anything]",
		]);

		expect(
			routeMatcher("/api/someslug/greetings/something/somethingelse.txt"),
		).toEqual({
			matchedRoute: "/api/[someslug]/greetings/[...anything]",
			routeParams: {
				someslug: "someslug",
				anything: ["something", "somethingelse.txt"],
			},
		});

		expect(routeMatcher("/api/someslug/greetings/single")).toEqual({
			matchedRoute: "/api/[someslug]/greetings/[...anything]",
			routeParams: {
				someslug: "someslug",
				anything: ["single"],
			},
		});
	});

	test("should handle URL decoding", () => {
		const routeMatcher = createRouteMatcher(["/api/[id]"]);

		expect(routeMatcher("/api/hello%20world")).toEqual({
			matchedRoute: "/api/[id]",
			routeParams: { id: "hello world" },
		});
	});

	test("should prioritize exact matches over dynamic routes", () => {
		const routeMatcher = createRouteMatcher(["/api/[id]", "/api/specific"]);

		expect(routeMatcher("/api/specific")).toEqual({
			matchedRoute: "/api/specific",
			routeParams: {},
		});
	});

	test("should prioritize routes with fewer parameters", () => {
		const routeMatcher = createRouteMatcher([
			"/api/[id]/[action]",
			"/api/[id]/edit",
		]);

		expect(routeMatcher("/api/123/edit")).toEqual({
			matchedRoute: "/api/[id]/edit",
			routeParams: { id: "123" },
		});
	});

	test("should handle trailing slashes consistently", () => {
		const routeMatcher = createRouteMatcher(["/api/test"]);

		expect(routeMatcher("/api/test")).toEqual({
			matchedRoute: "/api/test",
			routeParams: {},
		});

		expect(routeMatcher("/api/test/")).toEqual({
			matchedRoute: "/api/test",
			routeParams: {},
		});
	});

	test("should handle edge cases", () => {
		const routeMatcher = createRouteMatcher(["/"]);

		expect(routeMatcher("/")).toEqual({
			matchedRoute: "/",
			routeParams: {},
		});

		expect(routeMatcher("")).toBe(null);
		expect(routeMatcher("/nonexistent")).toBe(null);
	});

	test("should throw error for empty routes array", () => {
		expect(() => createRouteMatcher([])).toThrow(
			"Routes array cannot be empty",
		);
	});

	test("should throw error for non-string routes", () => {
		expect(() =>
			Reflect.apply(createRouteMatcher, undefined, [["/valid", 123]]),
		).toThrow("All routes must be strings");
	});

	test("should return null for non-string paths", () => {
		const routeMatcher = createRouteMatcher(["/test"]);
		expect(Reflect.apply(routeMatcher, undefined, [null])).toBe(null);
		expect(Reflect.apply(routeMatcher, undefined, [undefined])).toBe(null);
		expect(Reflect.apply(routeMatcher, undefined, [123])).toBe(null);
	});
});

describe("utility functions", () => {
	test("isValidRoute should validate route patterns", () => {
		expect(isValidRoute("/valid/route")).toBe(true);
		expect(isValidRoute("/api/[id]")).toBe(true);
		expect(isValidRoute("/api/[...catchall]")).toBe(true);
		expect(isValidRoute("/api/[[optional]]")).toBe(true);
	});

	test("getRouteParameters should extract parameter names", () => {
		expect(getRouteParameters("/api/[id]")).toEqual(["id"]);
		expect(getRouteParameters("/api/[id]/[action]")).toEqual(["id", "action"]);
		expect(getRouteParameters("/api/[...catchall]")).toEqual(["catchall"]);
		expect(getRouteParameters("/static/route")).toEqual([]);
	});
});

describe("comprehensive route matching", () => {
	test("should match all test cases from original implementation", () => {
		const routeMatcher = createRouteMatcher([
			"/health",
			"/api/nested",
			"/api/items/[item_name]",
			"/api/[someslug]/list",
			"/api/[slug1]/deepnest/[slug2]/image.png",
			"/api/[someslug]/greetings/[...anything]",
		]);

		const testCases = [
			{
				path: "/health",
				expected: { matchedRoute: "/health", routeParams: {} },
			},
			{
				path: "/api/nested",
				expected: { matchedRoute: "/api/nested", routeParams: {} },
			},
			{
				path: "/api/items/someitem",
				expected: {
					matchedRoute: "/api/items/[item_name]",
					routeParams: { item_name: "someitem" },
				},
			},
			{
				path: "/api/someslug/list",
				expected: {
					matchedRoute: "/api/[someslug]/list",
					routeParams: { someslug: "someslug" },
				},
			},
			{
				path: "/api/slug1/deepnest/slug2/image.png",
				expected: {
					matchedRoute: "/api/[slug1]/deepnest/[slug2]/image.png",
					routeParams: { slug1: "slug1", slug2: "slug2" },
				},
			},
			{
				path: "/api/someslug/greetings/something/somethingelse.txt",
				expected: {
					matchedRoute: "/api/[someslug]/greetings/[...anything]",
					routeParams: {
						someslug: "someslug",
						anything: ["something", "somethingelse.txt"],
					},
				},
			},
		];

		for (const { path, expected } of testCases) {
			expect(routeMatcher(path)).toEqual(expected);
		}
	});

	test("should support optional single parameters and root optional catch-alls", () => {
		const optionalMatcher = createRouteMatcher(["/api/[[optional]]"]);
		expect(optionalMatcher("/api")).toEqual({
			matchedRoute: "/api/[[optional]]",
			routeParams: {},
		});
		expect(optionalMatcher("/api/")).toEqual({
			matchedRoute: "/api/[[optional]]",
			routeParams: {},
		});
		expect(optionalMatcher("/api/v2")).toEqual({
			matchedRoute: "/api/[[optional]]",
			routeParams: { optional: "v2" },
		});
		expect(optionalMatcher("/api/v2/extra")).toBe(null);

		const rootCatchAll = createRouteMatcher(["/[[...slug]]"]);
		expect(rootCatchAll("")).toBe(null);
		expect(rootCatchAll("/")).toEqual({
			matchedRoute: "/[[...slug]]",
			routeParams: {},
		});
		expect(rootCatchAll("/docs/intro")).toEqual({
			matchedRoute: "/[[...slug]]",
			routeParams: { slug: ["docs", "intro"] },
		});
	});

	test("should prioritize static prefixes over generic dynamic and catch-all routes", () => {
		const catchAllMatcher = createRouteMatcher([
			"/[...fallback]",
			"/api/[org]/[...rest]",
		]);
		expect(catchAllMatcher("/api/tscircuit/v1/pkg")).toEqual({
			matchedRoute: "/api/[org]/[...rest]",
			routeParams: { org: "tscircuit", rest: ["v1", "pkg"] },
		});

		const optionalStaticMatcher = createRouteMatcher([
			"/[org]",
			"/users/[[id]]",
		]);
		expect(optionalStaticMatcher("/users")).toEqual({
			matchedRoute: "/users/[[id]]",
			routeParams: {},
		});
		expect(optionalStaticMatcher("/users/42")).toEqual({
			matchedRoute: "/users/[[id]]",
			routeParams: { id: "42" },
		});
	});
});
