import type { NewReview, Place, PrivateUser, Registration, Review } from "./types";

const API_URL = import.meta.env.VITE_API_URL;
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

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const body = await readJson(response);
  if (!response.ok) {
    throw new ApiError(errorMessageFrom(body), response.status);
  }
  return body as T;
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
