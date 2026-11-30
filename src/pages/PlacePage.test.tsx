import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { addReview, ApiError, getMe, getPlace, getPlaceReviews } from "../api/client";
import type { Place, Review } from "../api/types";
import { AuthProvider } from "../auth/AuthContext";
import { PlacePage } from "./PlacePage";

vi.mock("../api/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../api/client")>()),
  getPlace: vi.fn(),
  getPlaceReviews: vi.fn(),
  addReview: vi.fn(),
  getMe: vi.fn(),
}));

const GRACE = { id: "u1", first_name: "Grace", last_name: "Hopper" };
const CANAL_LOFT: Place = {
  id: "p1",
  name: "Canal Loft",
  description: "A bright loft near the old canal.",
  address: "8 Calle Luna",
  latitude: 18.46,
  longitude: -66.1,
  number_of_rooms: 2,
  number_of_bathrooms: 1,
  price_per_night: 120,
  max_guests: 3,
  amenity_ids: ["a1"],
  host_id: GRACE.id,
  host: GRACE,
  city: { id: "c1", name: "San Juan" },
  country: { code: "PR", name: "Puerto Rico" },
  amenities: [{ id: "a1", name: "Kitchen" }],
};
const ADA_REVIEW: Review = {
  id: "r1",
  place_id: "p1",
  user_id: "u2",
  rating: 5,
  comment: "Quiet and easy to find.",
  created_at: "2026-11-30T00:00:00",
  author: { id: "u2", first_name: "Ada", last_name: "Lovelace" },
};

function renderPlacePage({ isLoggedIn }: { isLoggedIn: boolean }) {
  if (isLoggedIn) localStorage.setItem("hbnb.token", "tok");
  vi.mocked(getMe).mockResolvedValue({ ...GRACE, id: "u3", email: "sol@test.com", created_at: "", updated_at: "" });
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/places/p1"]}>
        <Routes>
          <Route path="/places/:placeId" element={<PlacePage />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe("PlacePage", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(getPlace).mockResolvedValue(CANAL_LOFT);
    vi.mocked(getPlaceReviews).mockResolvedValue([ADA_REVIEW]);
  });

  it("should show the host in the place facts", async () => {
    renderPlacePage({ isLoggedIn: false });

    expect(await screen.findByText(/Host Grace Hopper/)).toBeTruthy();
  });

  it("should show the review form when logged in", async () => {
    renderPlacePage({ isLoggedIn: true });

    expect(await screen.findByRole("button", { name: "Add review" })).toBeTruthy();
  });

  it("should show a login link instead of the form when logged out", async () => {
    renderPlacePage({ isLoggedIn: false });

    const link = await screen.findByRole("link", { name: /Log in to leave a review/ });

    expect(link.getAttribute("href")).toBe("/login");
  });

  it("should show the api message when a review is rejected", async () => {
    vi.mocked(addReview).mockRejectedValue(new ApiError("Hosts cannot review their own place", 400));
    renderPlacePage({ isLoggedIn: true });
    await userEvent.type(await screen.findByLabelText("Comment"), "My own place");

    await userEvent.click(screen.getByRole("button", { name: "Add review" }));

    expect(await screen.findByText("Hosts cannot review their own place")).toBeTruthy();
  });

  it("should keep the typed comment when a review is rejected", async () => {
    vi.mocked(addReview).mockRejectedValue(new ApiError("Hosts cannot review their own place", 400));
    renderPlacePage({ isLoggedIn: true });
    const comment = await screen.findByLabelText<HTMLTextAreaElement>("Comment");
    await userEvent.type(comment, "My own place");

    await userEvent.click(screen.getByRole("button", { name: "Add review" }));

    await screen.findByText("Hosts cannot review their own place");
    expect(comment.value).toBe("My own place");
  });

  it("should offer to log in again when the token expired mid-session", async () => {
    vi.mocked(addReview).mockRejectedValue(new ApiError("Login required: Signature has expired", 401));
    renderPlacePage({ isLoggedIn: true });
    await userEvent.type(await screen.findByLabelText("Comment"), "Lovely");

    await userEvent.click(screen.getByRole("button", { name: "Add review" }));

    expect((await screen.findByRole("link", { name: /log in again/i })).getAttribute("href")).toBe("/login");
  });

  it("should list a new review after it is added", async () => {
    vi.mocked(addReview).mockResolvedValue({ ...ADA_REVIEW, id: "r2", comment: "Great light." });
    renderPlacePage({ isLoggedIn: true });
    await userEvent.type(await screen.findByLabelText("Comment"), "Great light.");

    await userEvent.click(screen.getByRole("button", { name: "Add review" }));

    expect(await screen.findByText("Great light.")).toBeTruthy();
  });

  it("should show not found for an unknown place", async () => {
    vi.mocked(getPlace).mockRejectedValue(new ApiError("Place not found", 404));

    renderPlacePage({ isLoggedIn: false });

    expect(await screen.findByText("Place not found")).toBeTruthy();
  });
});
