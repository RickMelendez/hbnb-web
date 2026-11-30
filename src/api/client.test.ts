import { describe, expect, it, vi } from "vitest";

import { addReview, ApiError, getPlaces, login } from "./client";

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("api client", () => {
  it("should throw ApiError with the api message on a 400", async () => {
    mockFetch(400, { message: "'rating' must be at most 5" });

    await expect(addReview("p1", { rating: 9, comment: "x" }, "t")).rejects.toMatchObject({
      status: 400,
      message: "'rating' must be at most 5",
    });
  });

  it("should throw an ApiError instance", async () => {
    mockFetch(404, { message: "Place not found" });

    await expect(getPlaces()).rejects.toBeInstanceOf(ApiError);
  });

  it("should send the bearer token when adding a review", async () => {
    const fetchMock = mockFetch(201, { id: "r1" });

    await addReview("p1", { rating: 5, comment: "x" }, "tok");

    expect(new Headers(fetchMock.mock.calls[0][1].headers).get("Authorization")).toBe("Bearer tok");
  });

  it("should return the access token from login", async () => {
    mockFetch(200, { access_token: "tok" });

    await expect(login("a@b.co", "pw-123456")).resolves.toBe("tok");
  });

  it("should use a generic message when the error body is not json", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>Bad gateway</html>", { status: 502 })));

    await expect(getPlaces()).rejects.toMatchObject({ status: 502, message: "Something went wrong. Try again." });
  });

  it("should treat a successful response that is not json as an error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<!doctype html><html></html>", { status: 200 })));

    await expect(getPlaces()).rejects.toBeInstanceOf(ApiError);
  });

  it("should fail with a clear error when the api url is not configured", async () => {
    vi.stubEnv("VITE_API_URL", "");
    vi.stubGlobal("fetch", vi.fn());

    await expect(getPlaces()).rejects.toThrow("VITE_API_URL");
  });

  it("should ignore a trailing slash in the api url", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.test/");
    const fetchMock = mockFetch(200, []);

    await getPlaces();

    expect(fetchMock.mock.calls[0][0]).toBe("https://api.test/places/");
  });
});
