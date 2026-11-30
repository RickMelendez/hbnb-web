import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { ScrollToTop } from "./ScrollToTop";

describe("ScrollToTop", () => {
  it("should scroll to the top when the route changes", async () => {
    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);
    render(
      <MemoryRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Link to="/places/p1">Open place</Link>} />
          <Route path="/places/:placeId" element={<p>Place</p>} />
        </Routes>
      </MemoryRouter>,
    );
    scrollTo.mockClear();

    await userEvent.click(screen.getByRole("link", { name: "Open place" }));

    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
