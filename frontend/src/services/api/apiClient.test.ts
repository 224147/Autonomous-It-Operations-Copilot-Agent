import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "./apiClient";

describe("apiRequest", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("calls the same-origin API path and parses JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "1" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(apiRequest<{ id: string }>("/api/v1/ping")).resolves.toEqual({ id: "1" });
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/v1\/ping$/);
  });

  it("throws ApiError with the backend detail message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: "Not authenticated" }), { status: 401 })));
    await expect(apiRequest("/api/v1/ping")).rejects.toMatchObject({ name: "ApiError", status: 401, message: "Not authenticated" });
    expect(ApiError).toBeDefined();
  });
});
