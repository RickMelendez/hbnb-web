import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { getPlaces } from "../api/client";
import type { Place } from "../api/types";
import { HomePage } from "./HomePage";

vi.mock("../api/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../api/client")>()),
  getPlaces: vi.fn(),
}));

function place(id: string, name: string, price: number): Place {
  return {
    id,
    name,
    description: "",
    address: "",
    latitude: 0,
    longitude: 0,
    number_of_rooms: 1,
    number_of_bathrooms: 1,
    price_per_night: price,
    max_guests: 2,
    amenity_ids: [],
    host_id: "u1",
    host: { id: "u1", first_name: "Grace", last_name: "Hopper" },
    city: { id: "c1", name: "Ponce" },
    country: { code: "PR", name: "Puerto Rico" },
    amenities: [],
  };
}

describe("HomePage", () => {
  it("should show the cheapest nightly price in the hero", async () => {
    vi.mocked(getPlaces).mockResolvedValue([place("p1", "Canal Loft", 120), place("p2", "Hill Studio", 84.6)]);

    render(<MemoryRouter><HomePage /></MemoryRouter>);

    expect(await screen.findByText("From $85 a night")).toBeTruthy();
  });

  it("should link each place card to its page", async () => {
    vi.mocked(getPlaces).mockResolvedValue([place("p2", "Hill Studio", 85)]);

    render(<MemoryRouter><HomePage /></MemoryRouter>);

    expect((await screen.findByRole("link", { name: /Hill Studio/ })).getAttribute("href")).toBe("/places/p2");
  });
});
