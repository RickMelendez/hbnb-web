import type { NewReview, Place, PrivateUser, Registration, Review } from "./types";

const NO_CONTENT = 204;
const GENERIC_ERROR_MESSAGE = "Something went wrong. Try again.";
const UNREACHABLE_MESSAGE = "Couldn't reach the server. Try again.";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Text to show a person for anything a request threw: the API's own message when there is one. */
export function toErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : UNREACHABLE_MESSAGE;
}

export function getPlaces(): Promise<Place[]> {
  return request("/places/");
}

export function getPlace(placeId: string): Promise<Place> {
  return request(`/places/${encodeURIComponent(placeId)}`);
}

export function getPlaceReviews(placeId: string): Promise<Review[]> {
  return request(`/places/${encodeURIComponent(placeId)}/reviews`);
}

export function addReview(placeId: string, review: NewReview, token: string): Promise<Review> {
  return request(`/places/${encodeURIComponent(placeId)}/reviews`, { method: "POST", body: review }, token);
}

export async function login(email: string, password: string): Promise<string> {
  const { access_token } = await request<{ access_token: string }>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  return access_token;
}

export function register(registration: Registration): Promise<PrivateUser> {
  return request("/users/", { method: "POST", body: registration });
}

export function getMe(token: string): Promise<PrivateUser> {
  return request("/auth/me", {}, token);
}

type RequestOptions = { method?: string; body?: unknown };

async function request<T>(path: string, options: RequestOptions = {}, token?: string): Promise<T> {
  const headers = new Headers();
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${apiBaseUrl()}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const body = await readJson(response);
  // A 200 with an HTML body means the request never reached the API (for example the
  // static host's index.html fallback), so it must not be treated as data.
  if (!response.ok || (body === null && response.status !== NO_CONTENT)) {
    throw new ApiError(errorMessageFrom(body), response.status);
  }
  return body as T;
}

function apiBaseUrl(): string {
  const url = import.meta.env.VITE_API_URL;
  if (!url) throw new Error("VITE_API_URL is not set. Copy .env.example to .env, or set it at build time.");
  return url.replace(/\/+$/, "");
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    // Empty 204 bodies and HTML error pages from the hosting proxy aren't JSON.
    return null;
  }
}

function errorMessageFrom(body: unknown): string {
  const message = (body as { message?: unknown } | null)?.message;
  return typeof message === "string" ? message : GENERIC_ERROR_MESSAGE;
}
